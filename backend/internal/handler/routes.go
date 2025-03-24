package handler

import (
	"net/http"

	"github.com/justinas/alice"
)

func SetupRoutes(
	mux *http.ServeMux,
	authMiddleware alice.Constructor,
	authHandler *AuthHandler,
	snippetHandler *SnippetHandler,
) {
	registerAuthRoutes(mux, authHandler)
	registerSnippetRoutes(mux, snippetHandler, authMiddleware)
}

func registerAuthRoutes(mux *http.ServeMux, handler *AuthHandler) {
	mux.HandleFunc("POST /auth/login", handler.Login)
	mux.HandleFunc("POST /auth/register", handler.Register)
	mux.HandleFunc("POST /auth/refresh", handler.RefreshToken)
}

func registerSnippetRoutes(mux *http.ServeMux, handler *SnippetHandler, authMiddleware alice.Constructor) {
	mux.HandleFunc("GET /snippets", handler.ListSnippets)
	mux.HandleFunc("GET /snippets/{id}", handler.GetSnippet)

	createHandler := authMiddleware(http.HandlerFunc(handler.CreateSnippet))
	mux.Handle("POST /snippets/create", createHandler)

	deleteHandler := authMiddleware(http.HandlerFunc(handler.DeleteSnippet))
	mux.Handle("DELETE /snippets/{id}", deleteHandler)
}
