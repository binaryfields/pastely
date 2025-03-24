package handler

import (
	"net/http"
	"pastely/internal/handler/dto"
	"pastely/internal/httpx"
	"pastely/internal/service"

	ierrors "pastely/internal/errors"
)

type SnippetHandler struct {
	snippetService *service.SnippetService
}

func NewSnippetHandler(snippetService *service.SnippetService) *SnippetHandler {
	return &SnippetHandler{snippetService: snippetService}
}

func (h *SnippetHandler) CreateSnippet(w http.ResponseWriter, r *http.Request) {
	var req dto.SnippetCreateRequest

	if err := httpx.ParseJson(r, &req); err != nil {
		httpx.Error(r.Context(), w, ierrors.ErrInvalidInput)
		return
	}

	snippet := req.ToSnippet()

	createdSnippet, err := h.snippetService.CreateSnippet(r.Context(), snippet)
	if err != nil {
		httpx.Error(r.Context(), w, err)
		return
	}

	response := dto.ToSnippetResponse(createdSnippet)
	httpx.Json(w, http.StatusOK, response)
}

func (h *SnippetHandler) DeleteSnippet(w http.ResponseWriter, r *http.Request) {
	snippetID := r.PathValue("id")
	if snippetID == "" {
		httpx.Error(r.Context(), w, ierrors.ErrInvalidInput)
		return
	}

	snippet, err := h.snippetService.GetSnippet(r.Context(), snippetID)
	if err != nil {
		httpx.Error(r.Context(), w, err)
		return
	}

	err = h.snippetService.DeleteSnippet(r.Context(), snippet)
	if err != nil {
		httpx.Error(r.Context(), w, err)
		return
	}

	httpx.NoContent(w, http.StatusOK)
}

func (h *SnippetHandler) GetSnippet(w http.ResponseWriter, r *http.Request) {
	snippetID := r.PathValue("id")
	if snippetID == "" {
		httpx.Error(r.Context(), w, ierrors.ErrInvalidInput)
		return
	}

	snippet, err := h.snippetService.GetSnippet(r.Context(), snippetID)
	if err != nil {
		httpx.Error(r.Context(), w, err)
		return
	}

	response := dto.ToSnippetResponse(snippet)
	httpx.Json(w, http.StatusOK, response)
}

func (h *SnippetHandler) ListSnippets(w http.ResponseWriter, r *http.Request) {
	snippets, err := h.snippetService.ListSnippets(r.Context())
	if err != nil {
		httpx.Error(r.Context(), w, err)
		return
	}

	response := dto.ToSnippetsListResponse(snippets)
	httpx.Json(w, http.StatusOK, response)
}
