package main

import (
	"net/http"

	"pastely/internal/auth"
	"pastely/internal/snippet"
)

func RegisterRoutes(mux *http.ServeMux, c *Container) {
	auth.RegisterRoutes(mux, auth.NewHandler(c.AuthService))
	snippet.RegisterRoutes(mux, snippet.NewHandler(c.SnippetService), c.AuthMiddleware, c.OptionalAuthMiddleware)
}
