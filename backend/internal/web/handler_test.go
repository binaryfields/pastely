package web

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"regexp"
	"strings"
	"testing"
	"testing/fstest"
	"time"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

const indexWithMarkers = `<!doctype html><html><head><meta charset="UTF-8" />` +
	`<!--app-head--><title>Pastely</title><!--/app-head-->` +
	`<script src="/theme-init.js"></script></head><body><div id="root"></div><!--app-data-->` +
	`<script type="module" src="/assets/index-abc.js"></script></body></html>`

const indexWithoutMarkers = `<!doctype html><html lang="en"><head><meta charset="UTF-8" /><title>Pastely</title>` +
	`</head><body><div id="root"></div></body></html>`

type call struct {
	id        string
	countView bool
}

type fakeSource struct {
	snippet *Snippet
	err     error
	calls   []call
}

func (f *fakeSource) Snippet(_ context.Context, id string, countView bool) (*Snippet, error) {
	f.calls = append(f.calls, call{id, countView})
	return f.snippet, f.err
}

func testSnippet() *Snippet {
	return &Snippet{
		ID:        "V1StGXR8_Z5jdHi6B-myT",
		Username:  "mira",
		Title:     "useDebounced",
		Content:   "import { useEffect } from \"react\";\n\nexport const x = 1;",
		Language:  "typescript",
		Size:      54,
		Views:     12,
		Likes:     3,
		CreatedAt: time.Date(2026, 12, 8, 9, 14, 0, 0, time.UTC),
	}
}

func newTestHandler(t *testing.T, index string, source *fakeSource) *Handler {
	t.Helper()
	files := fstest.MapFS{
		"index.html":           {Data: []byte(index)},
		"assets/index-abc.js":  {Data: []byte("console.log(1)")},
		"theme-init.js":        {Data: []byte("void 0")},
		"favicon.svg":          {Data: []byte("<svg/>")},
		"assets/fonts/x.woff2": {Data: []byte("woff")},
	}
	h, err := NewHandler(files, source, "https://pastely.test/")
	require.NoError(t, err)
	return h
}

func serve(h *Handler, method, target, userAgent string) *httptest.ResponseRecorder {
	mux := http.NewServeMux()
	RegisterRoutes(mux, h)
	req := httptest.NewRequest(method, target, nil)
	if userAgent != "" {
		req.Header.Set("User-Agent", userAgent)
	}
	rec := httptest.NewRecorder()
	mux.ServeHTTP(rec, req)
	return rec
}

var dataBlock = regexp.MustCompile(`<script type="application/json" id="pastely-data">(.*?)</script>`)

func TestSnippetPage(t *testing.T) {
	t.Run("injects metadata and the snippet, and counts the view", func(t *testing.T) {
		source := &fakeSource{snippet: testSnippet()}
		rec := serve(newTestHandler(t, indexWithMarkers, source), http.MethodGet, "/s/V1StGXR8_Z5jdHi6B-myT", "Mozilla/5.0 Safari")

		assert.Equal(t, http.StatusOK, rec.Code)
		assert.Equal(t, "no-store", rec.Header().Get("Cache-Control"))
		assert.Equal(t, "text/html; charset=utf-8", rec.Header().Get("Content-Type"))
		assert.Equal(t, []call{{"V1StGXR8_Z5jdHi6B-myT", true}}, source.calls)

		body := rec.Body.String()
		assert.Contains(t, body, "<title>useDebounced · Pastely</title>")
		assert.NotContains(t, body, "<title>Pastely</title>", "the default title is replaced")
		assert.Contains(t, body, `<meta property="og:title" content="useDebounced" />`)
		assert.Contains(t, body, `<meta property="og:url" content="https://pastely.test/s/V1StGXR8_Z5jdHi6B-myT" />`)
		assert.Contains(t, body, `<meta name="description" content="by @mira · typescript · import { useEffect } from &#34;react&#34;; export const x = 1;" />`)

		match := dataBlock.FindStringSubmatch(body)
		require.Len(t, match, 2)
		var payload map[string]any
		require.NoError(t, json.Unmarshal([]byte(match[1]), &payload))
		assert.Equal(t, "V1StGXR8_Z5jdHi6B-myT", payload["id"])
		assert.Equal(t, false, payload["liked"])
		assert.Equal(t, float64(3), payload["likes"])
		assert.Equal(t, "2026-12-08T09:14:00Z", payload["created_at"])
		assert.Less(t, strings.Index(body, "pastely-data"), strings.Index(body, "/assets/index-abc.js"),
			"data comes before the app script")
	})

	t.Run("escapes hostile titles and content", func(t *testing.T) {
		hostile := testSnippet()
		hostile.Title = `</title><script>alert(1)</script>`
		hostile.Content = "</script><script>alert(2)</script>" + string(rune(0x2028))
		rec := serve(newTestHandler(t, indexWithMarkers, &fakeSource{snippet: hostile}), http.MethodGet, "/s/x", "")

		body := rec.Body.String()
		assert.NotContains(t, body, "<script>alert(")
		assert.Contains(t, body, "&lt;/title&gt;&lt;script&gt;alert(1)&lt;/script&gt; · Pastely</title>")
		match := dataBlock.FindStringSubmatch(body)
		require.Len(t, match, 2)
		assert.NotContains(t, match[1], "<", "every < is escaped, so the block can't be closed early")
		assert.NotContains(t, match[1], string(rune(0x2028)), "line separators are escaped")
		var payload SnippetPayload
		require.NoError(t, json.Unmarshal([]byte(match[1]), &payload))
		assert.Equal(t, hostile.Content, payload.Content, "round-trips exactly")
	})

	t.Run("does not count link-preview crawlers or HEAD requests", func(t *testing.T) {
		source := &fakeSource{snippet: testSnippet()}
		h := newTestHandler(t, indexWithMarkers, source)
		serve(h, http.MethodGet, "/s/a", "Slackbot-LinkExpanding 1.0 (+https://api.slack.com/robots)")
		serve(h, http.MethodHead, "/s/b", "Mozilla/5.0 Safari")
		assert.Equal(t, []call{{"a", false}, {"b", false}}, source.calls)
	})

	t.Run("returns 404 with a noindex page for missing or expired snippets", func(t *testing.T) {
		rec := serve(newTestHandler(t, indexWithMarkers, &fakeSource{err: ErrNotFound}), http.MethodGet, "/s/gone", "")
		assert.Equal(t, http.StatusNotFound, rec.Code)
		body := rec.Body.String()
		assert.Contains(t, body, "<title>Snippet not found · Pastely</title>")
		assert.Contains(t, body, `<meta name="robots" content="noindex" />`)
		assert.NotContains(t, body, "pastely-data")
	})

	t.Run("falls back to the plain shell when loading fails", func(t *testing.T) {
		rec := serve(newTestHandler(t, indexWithMarkers, &fakeSource{err: errors.New("db down")}), http.MethodGet, "/s/x", "")
		assert.Equal(t, http.StatusOK, rec.Code)
		assert.Contains(t, rec.Body.String(), "<title>Pastely</title>")
		assert.NotContains(t, rec.Body.String(), "pastely-data")
	})

	t.Run("injects without markers", func(t *testing.T) {
		rec := serve(newTestHandler(t, indexWithoutMarkers, &fakeSource{snippet: testSnippet()}), http.MethodGet, "/s/x", "")
		body := rec.Body.String()
		assert.Less(t, strings.Index(body, "useDebounced · Pastely"), strings.Index(body, "<title>Pastely</title>"),
			"the injected title comes first, so browsers use it")
		assert.Contains(t, body, `<script type="application/json" id="pastely-data">`)
		assert.True(t, strings.HasSuffix(body, "</script></body></html>"))
	})
}

func TestApp(t *testing.T) {
	h := newTestHandler(t, indexWithMarkers, &fakeSource{})

	t.Run("serves hashed assets as immutable", func(t *testing.T) {
		rec := serve(h, http.MethodGet, "/assets/index-abc.js", "")
		assert.Equal(t, http.StatusOK, rec.Code)
		assert.Equal(t, "public, max-age=31536000, immutable", rec.Header().Get("Cache-Control"))
		assert.Contains(t, rec.Header().Get("Content-Type"), "javascript")
		assert.Equal(t, "console.log(1)", rec.Body.String())
	})

	t.Run("serves other files with revalidation", func(t *testing.T) {
		rec := serve(h, http.MethodGet, "/theme-init.js", "")
		assert.Equal(t, http.StatusOK, rec.Code)
		assert.Equal(t, "no-cache", rec.Header().Get("Cache-Control"))
	})

	for _, route := range []string{"/", "/u/mira", "/new", "/login?next=%2Fnew", "/index.html", "/assets"} {
		t.Run("serves index.html for "+route, func(t *testing.T) {
			rec := serve(h, http.MethodGet, route, "")
			assert.Equal(t, http.StatusOK, rec.Code)
			assert.Equal(t, "no-cache", rec.Header().Get("Cache-Control"))
			assert.Contains(t, rec.Body.String(), "<title>Pastely</title>")
			assert.Contains(t, rec.Body.String(), `<div id="root"></div>`)
		})
	}

	t.Run("keeps unknown API paths as 404", func(t *testing.T) {
		rec := serve(h, http.MethodGet, "/v1/nope", "")
		assert.Equal(t, http.StatusNotFound, rec.Code)
		assert.NotContains(t, rec.Body.String(), "<div id=\"root\">")
	})

	t.Run("does not escape the files root", func(t *testing.T) {
		// The mux redirects dot-dot paths; call the handler directly to test its own cleaning.
		req := httptest.NewRequest(http.MethodGet, "/", nil)
		req.URL.Path = "/../../etc/passwd"
		rec := httptest.NewRecorder()
		h.App(rec, req)
		assert.Equal(t, http.StatusOK, rec.Code)
		assert.Contains(t, rec.Body.String(), `<div id="root"></div>`)
	})
}

func TestNewHandler(t *testing.T) {
	_, err := NewHandler(fstest.MapFS{}, &fakeSource{}, "https://pastely.test")
	assert.ErrorContains(t, err, "index.html")

	_, err = NewHandler(fstest.MapFS{"index.html": {Data: []byte("<html><!--app-head--><title>x</title></html>")}}, &fakeSource{}, "https://pastely.test")
	assert.ErrorContains(t, err, "<!--/app-head-->")
}

func TestDescribe(t *testing.T) {
	s := testSnippet()
	s.Language = ""
	s.Content = strings.Repeat("word ", 100)
	d := describe(s)
	assert.True(t, strings.HasPrefix(d, "by @mira · plain text · word word"))
	assert.LessOrEqual(t, len([]rune(d)), descriptionLength)
	assert.True(t, strings.HasSuffix(d, "…"))
}
