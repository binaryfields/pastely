package snippet

import (
	"net/http"

	"pastely/internal/domain"
	"pastely/internal/platform/httpx"
)

type Handler struct {
	service *Service
}

func NewHandler(service *Service) *Handler {
	return &Handler{service: service}
}

func (h *Handler) Create(w http.ResponseWriter, r *http.Request) {
	var req CreateRequest

	if err := httpx.ParseJson(r, &req); err != nil {
		httpx.Error(r.Context(), w, domain.ErrInvalidInput)
		return
	}

	snippet := req.ToSnippet()

	createdSnippet, err := h.service.CreateSnippet(r.Context(), snippet)
	if err != nil {
		httpx.Error(r.Context(), w, err)
		return
	}

	response := ToResponse(createdSnippet)
	httpx.Json(w, http.StatusOK, response)
}

func (h *Handler) Delete(w http.ResponseWriter, r *http.Request) {
	snippetID := r.PathValue("id")
	if snippetID == "" {
		httpx.Error(r.Context(), w, domain.ErrInvalidInput)
		return
	}

	snippet, err := h.service.GetSnippet(r.Context(), snippetID)
	if err != nil {
		httpx.Error(r.Context(), w, err)
		return
	}

	err = h.service.DeleteSnippet(r.Context(), snippet)
	if err != nil {
		httpx.Error(r.Context(), w, err)
		return
	}

	httpx.NoContent(w, http.StatusOK)
}

func (h *Handler) Get(w http.ResponseWriter, r *http.Request) {
	snippetID := r.PathValue("id")
	if snippetID == "" {
		httpx.Error(r.Context(), w, domain.ErrInvalidInput)
		return
	}

	snippet, err := h.service.GetSnippet(r.Context(), snippetID)
	if err != nil {
		httpx.Error(r.Context(), w, err)
		return
	}

	response := ToResponse(snippet)
	httpx.Json(w, http.StatusOK, response)
}

func (h *Handler) List(w http.ResponseWriter, r *http.Request) {
	snippets, err := h.service.ListSnippets(r.Context())
	if err != nil {
		httpx.Error(r.Context(), w, err)
		return
	}

	response := ToListResponse(snippets)
	httpx.Json(w, http.StatusOK, response)
}
