package snippet

import (
	"net/http"

	"github.com/justinas/alice"
)

func RegisterRoutes(mux *http.ServeMux, h *Handler, authMW alice.Constructor) {
	mux.HandleFunc("GET /snippets", h.List)
	mux.HandleFunc("GET /snippets/{id}", h.Get)

	mux.Handle("POST /snippets", authMW(http.HandlerFunc(h.Create)))
	mux.Handle("DELETE /snippets/{id}", authMW(http.HandlerFunc(h.Delete)))
}
