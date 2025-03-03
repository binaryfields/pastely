package handler

import (
	"encoding/json"
	"net/http"
	"pastely/internal/handler/dto"
	"pastely/internal/model"
	"pastely/internal/service"
	"pastely/internal/utils"
	"time"
)

type SnippetHandler struct {
	snippetService service.SnippetService
}

func NewSnippetHandler(snippetService service.SnippetService) *SnippetHandler {
	return &SnippetHandler{snippetService: snippetService}
}

func (h *SnippetHandler) GetSnippet(w http.ResponseWriter, r *http.Request) {
	snippetID := model.SnippetID(r.PathValue("id"))
	if snippetID == "" {
		utils.RespondError(w, http.StatusBadRequest, "snippet id is required", nil)
		return
	}

	snippet, err := h.snippetService.GetSnippet(r.Context(), snippetID)
	if err != nil {
		utils.HandleServiceError(w, "get snippet", err)
		return
	}

	utils.RespondJSON(w, http.StatusOK, snippet)
}

func (h *SnippetHandler) CreateSnippet(w http.ResponseWriter, r *http.Request) {
	var req dto.SnippetCreateRequest

	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		utils.RespondError(w, http.StatusBadRequest, "invalid request body", err)
		return
	}

	snippet := &model.Snippet{
		Title:     req.Title,
		Content:   req.Content,
		ExpiresAt: time.Now().AddDate(0, 0, req.ExpiresAt),
	}

	result, err := h.snippetService.CreateSnippet(r.Context(), snippet)
	if err != nil {
		utils.HandleServiceError(w, "create snippet", err)
		return
	}

	utils.RespondJSON(w, http.StatusCreated, result)
}

func (h *SnippetHandler) DeleteSnippet(w http.ResponseWriter, r *http.Request) {
	snippetID := model.SnippetID(r.PathValue("id"))
	if snippetID == "" {
		utils.RespondError(w, http.StatusBadRequest, "snippet id is required", nil)
		return
	}

	err := h.snippetService.DeleteSnippet(r.Context(), snippetID)
	if err != nil {
		utils.HandleServiceError(w, "delete snippet", err)
		return
	}

	w.WriteHeader(http.StatusNoContent)
}

func (h *SnippetHandler) ListSnippets(w http.ResponseWriter, r *http.Request) {
	snippets, err := h.snippetService.ListSnippets(r.Context())
	if err != nil {
		utils.HandleServiceError(w, "list snippets", err)
		return
	}

	utils.RespondJSON(w, http.StatusOK, snippets)
}
