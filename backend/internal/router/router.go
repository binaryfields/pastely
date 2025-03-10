package router

import (
	"net/http"
	"pastely/internal/config"
	"pastely/internal/handler"
	"pastely/internal/middleware"
)

type Router struct {
	snippetHandler *handler.SnippetHandler
}

func NewRouter(snippetHandler *handler.SnippetHandler) *Router {
	return &Router{
		snippetHandler: snippetHandler,
	}
}

func (r *Router) Setup(config *config.Config) http.Handler {
	mux := http.NewServeMux()

	r.registerSnippetRoutes(mux)

	handler := middleware.Logging(middleware.Timeout(config.RequestTimeout)(mux))

	return handler
}

func (r *Router) registerSnippetRoutes(mux *http.ServeMux) {
	mux.HandleFunc("GET /snippets", r.snippetHandler.ListSnippets)
	mux.HandleFunc("POST /snippets/create", r.snippetHandler.CreateSnippet)
	mux.HandleFunc("GET /snippets/{id}", r.snippetHandler.GetSnippet)
	mux.HandleFunc("DELETE /snippets/{id}", r.snippetHandler.DeleteSnippet)
}
