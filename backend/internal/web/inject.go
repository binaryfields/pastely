package web

import (
	"bytes"
	"encoding/json"
	"fmt"
	"html"
	"regexp"
	"strings"
	"unicode/utf8"
)

// Markers the frontend's index.html carries (PRD §7.9). The head region between headStart and
// headEnd holds the default <title>; it is replaced per page. Without markers, head tags are
// inserted after <head> and data before </body>.
const (
	headStart  = "<!--app-head-->"
	headEnd    = "<!--/app-head-->"
	dataMarker = "<!--app-data-->"

	dataScriptID      = "pastely-data"
	descriptionLength = 160
)

var headOpen = regexp.MustCompile(`(?i)<head[^>]*>`)

// shell is index.html split around the two injection points.
type shell struct {
	beforeHead, betweenHeadAndData, afterData string
	defaultHead                               string
}

func parseShell(index []byte) (*shell, error) {
	page := string(index)

	var beforeHead, defaultHead, rest string
	if start := strings.Index(page, headStart); start >= 0 {
		end := strings.Index(page[start:], headEnd)
		if end < 0 {
			return nil, fmt.Errorf("index.html: %s without %s", headStart, headEnd)
		}
		end += start
		beforeHead = page[:start]
		defaultHead = page[start+len(headStart) : end]
		rest = page[end+len(headEnd):]
	} else {
		loc := headOpen.FindStringIndex(page)
		if loc == nil {
			return nil, fmt.Errorf("index.html: no <head> element")
		}
		beforeHead = page[:loc[1]]
		rest = page[loc[1]:]
	}

	var between, after string
	if i := strings.Index(rest, dataMarker); i >= 0 {
		between, after = rest[:i], rest[i+len(dataMarker):]
	} else if i := strings.LastIndex(strings.ToLower(rest), "</body>"); i >= 0 {
		between, after = rest[:i], rest[i:]
	} else {
		return nil, fmt.Errorf("index.html: no %s marker and no </body>", dataMarker)
	}

	return &shell{beforeHead: beforeHead, betweenHeadAndData: between, afterData: after, defaultHead: defaultHead}, nil
}

// render writes the page with the given head tags and data block. An empty head keeps the default.
func (s *shell) render(head, data string) []byte {
	if head == "" {
		head = s.defaultHead
	}
	var b bytes.Buffer
	b.Grow(len(s.beforeHead) + len(head) + len(s.betweenHeadAndData) + len(data) + len(s.afterData))
	b.WriteString(s.beforeHead)
	b.WriteString(head)
	b.WriteString(s.betweenHeadAndData)
	b.WriteString(data)
	b.WriteString(s.afterData)
	return b.Bytes()
}

// snippetHead builds the title, description, canonical, Open Graph, and Twitter tags (PRD R-12).
// Every value is HTML-escaped.
func snippetHead(s *Snippet, url string) string {
	title := s.Title + " · Pastely"
	description := describe(s)
	var b strings.Builder
	fmt.Fprintf(&b, "<title>%s</title>", html.EscapeString(title))
	meta := func(attr, key, value string) {
		fmt.Fprintf(&b, `<meta %s="%s" content="%s" />`, attr, key, html.EscapeString(value))
	}
	meta("name", "description", description)
	fmt.Fprintf(&b, `<link rel="canonical" href="%s" />`, html.EscapeString(url))
	meta("property", "og:type", "article")
	meta("property", "og:site_name", "Pastely")
	meta("property", "og:title", s.Title)
	meta("property", "og:description", description)
	meta("property", "og:url", url)
	meta("name", "twitter:card", "summary")
	meta("name", "twitter:title", s.Title)
	meta("name", "twitter:description", description)
	return b.String()
}

// notFoundHead keeps missing and expired snippets out of search results and previews.
func notFoundHead() string {
	return `<title>Snippet not found · Pastely</title><meta name="robots" content="noindex" />`
}

// describe summarizes a snippet for previews: author, language, and the start of the content.
func describe(s *Snippet) string {
	language := s.Language
	if strings.TrimSpace(language) == "" {
		language = "plain text"
	}
	excerpt := strings.Join(strings.Fields(s.Content), " ")
	prefix := fmt.Sprintf("by @%s · %s · ", s.Username, language)
	return prefix + truncate(excerpt, descriptionLength-utf8.RuneCountInString(prefix))
}

func truncate(s string, max int) string {
	if max <= 0 {
		return ""
	}
	if utf8.RuneCountInString(s) <= max {
		return s
	}
	runes := []rune(s)
	return strings.TrimSpace(string(runes[:max-1])) + "…"
}

// dataScript embeds the payload as a JSON data block. encoding/json escapes <, >, and & (and
// U+2028/U+2029), so the content can't close the script element. Data blocks aren't executed,
// so the CSP's script-src 'self' still holds.
func dataScript(payload SnippetPayload) (string, error) {
	data, err := json.Marshal(payload)
	if err != nil {
		return "", fmt.Errorf("marshal snippet payload: %w", err)
	}
	return fmt.Sprintf(`<script type="application/json" id="%s">%s</script>`, dataScriptID, data), nil
}
