package snippet

import (
	"net/http"

	"pastely/internal/platform/httpx"
)

type Handler struct {
	service *Service
}

func NewHandler(service *Service) *Handler {
	return &Handler{service: service}
}

func RegisterRoutes(mux *http.ServeMux, h *Handler) {
	mux.HandleFunc("GET /v1/snippets", h.List)
	mux.HandleFunc("GET /v1/snippets/{id}", h.Get)
	mux.HandleFunc("GET /v1/users/{username}/snippets", h.ListByUsername)
	mux.HandleFunc("GET /v1/snippets/{id}/like", h.GetLikeState)
	mux.HandleFunc("POST /v1/snippets", h.Create)
	mux.HandleFunc("DELETE /v1/snippets/{id}", h.Delete)
	mux.HandleFunc("POST /v1/snippets/{id}/like", h.ToggleLike)
}

func (h *Handler) Create(w http.ResponseWriter, r *http.Request) {
	var req CreateSnippetRequest
	if err := httpx.ParseJson(r, &req); err != nil {
		httpx.Error(w, err)
		return
	}

	detail, err := h.service.CreateSnippet(r.Context(), toCreateSnippetInput(req))
	if err != nil {
		httpx.Error(w, err)
		return
	}

	httpx.Json(w, http.StatusCreated, toSnippetResponseFromDetail(detail))
}

func (h *Handler) Delete(w http.ResponseWriter, r *http.Request) {
	if err := h.service.DeleteSnippet(r.Context(), r.PathValue("id")); err != nil {
		httpx.Error(w, err)
		return
	}

	httpx.NoContent(w, http.StatusNoContent)
}

func (h *Handler) ToggleLike(w http.ResponseWriter, r *http.Request) {
	liked, err := h.service.ToggleLike(r.Context(), r.PathValue("id"))
	if err != nil {
		httpx.Error(w, err)
		return
	}

	httpx.Json(w, http.StatusOK, toLikeResponse(liked))
}

func (h *Handler) Get(w http.ResponseWriter, r *http.Request) {
	detail, err := h.service.GetSnippet(r.Context(), r.PathValue("id"))
	if err != nil {
		httpx.Error(w, err)
		return
	}

	httpx.Json(w, http.StatusOK, toSnippetResponseFromDetail(detail))
}

// GetLikeState returns the like count and the caller's like without counting a view, so a page
// rendered from injected data can show the reader's own like (PRD B-28).
func (h *Handler) GetLikeState(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")

	state, err := h.service.GetLikeState(r.Context(), id)
	if err != nil {
		httpx.Error(w, err)
		return
	}

	response := toLikeStateResponse(state)
	httpx.Json(w, http.StatusOK, response)
}

func (h *Handler) List(w http.ResponseWriter, r *http.Request) {
	h.listSnippets(w, r, "")
}

func (h *Handler) ListByUsername(w http.ResponseWriter, r *http.Request) {
	h.listSnippets(w, r, r.PathValue("username"))
}

func (h *Handler) listSnippets(w http.ResponseWriter, r *http.Request, username string) {
	params, sort := httpx.ParsePage(r)

	result, err := h.service.ListSnippets(r.Context(), username, params, sort)
	if err != nil {
		httpx.Error(w, err)
		return
	}

	httpx.Json(w, http.StatusOK, toSnippetPageResponse(result))
}
