package handler

import (
	"encoding/json"
	"net/http"
	"pastely/internal/handler/dto"
	"pastely/internal/server"
	"pastely/internal/service"

	"github.com/go-playground/validator/v10"
)

var validate = validator.New()

type SnippetHandler struct {
	snippetService service.SnippetService
}

func NewSnippetHandler(snippetService service.SnippetService) *SnippetHandler {
	return &SnippetHandler{snippetService: snippetService}
}

func (h *SnippetHandler) GetSnippet(w http.ResponseWriter, r *http.Request) {
	snippetID := r.PathValue("id")
	if snippetID == "" {
		server.RespondError(w, http.StatusBadRequest, "snippet id is required", nil)
		return
	}

	snippet, err := h.snippetService.GetSnippet(r.Context(), snippetID)
	if err != nil {
		server.HandleServiceError(w, "get snippet", err)
		return
	}

	response := dto.ToSnippetResponse(snippet)
	server.RespondJSON(w, http.StatusOK, response)
}

func (h *SnippetHandler) CreateSnippet(w http.ResponseWriter, r *http.Request) {
	var req dto.SnippetCreateRequest

	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		server.RespondError(w, http.StatusBadRequest, "invalid request body", err)
		return
	}

	if err := validate.Struct(req); err != nil {
		server.RespondError(w, http.StatusBadRequest, "validation failed", err)
		return
	}

	snippet := req.ToSnippet(0)

	createdSnippet, err := h.snippetService.CreateSnippet(r.Context(), snippet)
	if err != nil {
		server.HandleServiceError(w, "create snippet", err)
		return
	}

	response := dto.ToSnippetResponse(createdSnippet)
	server.RespondJSON(w, http.StatusCreated, response)
}

func (h *SnippetHandler) DeleteSnippet(w http.ResponseWriter, r *http.Request) {
	snippetID := r.PathValue("id")
	if snippetID == "" {
		server.RespondError(w, http.StatusBadRequest, "snippet id is required", nil)
		return
	}

	err := h.snippetService.DeleteSnippet(r.Context(), snippetID)
	if err != nil {
		server.HandleServiceError(w, "delete snippet", err)
		return
	}

	w.WriteHeader(http.StatusNoContent)
}

func (h *SnippetHandler) ListSnippets(w http.ResponseWriter, r *http.Request) {
	snippets, err := h.snippetService.ListSnippets(r.Context())
	if err != nil {
		server.HandleServiceError(w, "list snippets", err)
		return
	}

	response := dto.ToSnippetsListResponse(snippets)
	server.RespondJSON(w, http.StatusOK, response)
}
