package web

import (
	"errors"
	"fmt"
	"io/fs"
	"log/slog"
	"net/http"
	"path"
	"strings"

	"pastely/internal/platform/botua"
)

// Handler serves the built frontend from files and injects shared snippets into /s/{id}
// (PRD §7.9, M8).
type Handler struct {
	files     fs.FS
	shell     *shell
	snippets  SnippetSource
	publicURL string
}

// NewHandler reads index.html from files once. publicURL is the site's absolute origin, used for
// canonical and Open Graph URLs.
func NewHandler(files fs.FS, snippets SnippetSource, publicURL string) (*Handler, error) {
	index, err := fs.ReadFile(files, "index.html")
	if err != nil {
		return nil, fmt.Errorf("read index.html: %w", err)
	}
	shell, err := parseShell(index)
	if err != nil {
		return nil, err
	}
	return &Handler{
		files:     files,
		shell:     shell,
		snippets:  snippets,
		publicURL: strings.TrimRight(publicURL, "/"),
	}, nil
}

func RegisterRoutes(mux *http.ServeMux, h *Handler) {
	mux.HandleFunc("GET /s/{id}", h.Snippet)
	mux.HandleFunc("GET /", h.App)
}

// Snippet renders a shared link: metadata in the head and the snippet as a data block, so the
// client neither waits for nor repeats the request (one view per visit). Link-preview crawlers
// and HEAD requests count no view.
func (h *Handler) Snippet(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	countView := r.Method == http.MethodGet && !botua.IsUnfurler(r.UserAgent())

	snippet, err := h.snippets.Snippet(r.Context(), id, countView)
	if errors.Is(err, ErrNotFound) {
		h.writePage(w, http.StatusNotFound, notFoundHead(), "")
		return
	}
	if err != nil {
		// The client loads the snippet itself and shows its own error state.
		slog.ErrorContext(r.Context(), "load shared snippet", slog.String("id", id), slog.String("error", err.Error()))
		h.writePage(w, http.StatusOK, "", "")
		return
	}

	payload := toSnippetPayload(snippet)
	data, err := dataScript(payload)
	if err != nil {
		slog.ErrorContext(r.Context(), "embed shared snippet", slog.String("id", id), slog.String("error", err.Error()))
		h.writePage(w, http.StatusOK, "", "")
		return
	}

	head := snippetHead(snippet, h.publicURL+"/s/"+id)
	h.writePage(w, http.StatusOK, head, data)
}

// App serves built files, and index.html for client-side routes. Unknown /v1 paths stay 404s.
func (h *Handler) App(w http.ResponseWriter, r *http.Request) {
	if strings.HasPrefix(r.URL.Path, "/v1/") {
		http.NotFound(w, r)
		return
	}

	name := strings.TrimPrefix(path.Clean(r.URL.Path), "/")
	if name != "" && name != "index.html" {
		if info, err := fs.Stat(h.files, name); err == nil && !info.IsDir() {
			if strings.HasPrefix(name, "assets/") {
				// Vite content-hashes everything under assets/.
				w.Header().Set("Cache-Control", "public, max-age=31536000, immutable")
			} else {
				w.Header().Set("Cache-Control", "no-cache")
			}
			http.ServeFileFS(w, r, h.files, name)
			return
		}
	}

	w.Header().Set("Cache-Control", "no-cache")
	h.writeHTML(w, http.StatusOK, h.shell.render("", ""))
}

func (h *Handler) writePage(w http.ResponseWriter, status int, head, data string) {
	// Shared-link pages carry per-visit counts and count a view, so they are never cached.
	w.Header().Set("Cache-Control", "no-store")
	h.writeHTML(w, status, h.shell.render(head, data))
}

func (h *Handler) writeHTML(w http.ResponseWriter, status int, body []byte) {
	w.Header().Set("Content-Type", "text/html; charset=utf-8")
	w.WriteHeader(status)
	_, _ = w.Write(body)
}
