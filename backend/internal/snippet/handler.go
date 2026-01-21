package snippet

import (
	"net/http"

	"pastely/internal/app"
	"pastely/internal/platform/database"
	"pastely/internal/platform/httpx"
	"pastely/internal/platform/httpx/middleware"
	"pastely/internal/platform/session"
)

type Handler struct {
	service *Service
}

func NewHandler(service *Service) *Handler {
	return &Handler{service: service}
}

func RegisterRoutes(mux *http.ServeMux, h *Handler, authMW middleware.Middleware) {
	mux.HandleFunc("GET /v1/snippets", h.List)
	mux.HandleFunc("GET /v1/snippets/{id}", h.Get)

	mux.Handle("POST /v1/snippets", authMW(http.HandlerFunc(h.Create)))
	mux.Handle("DELETE /v1/snippets/{id}", authMW(http.HandlerFunc(h.Delete)))
}

func (h *Handler) Create(w http.ResponseWriter, r *http.Request) {
	session, ok := session.GetSession(r.Context())
	if !ok {
		httpx.Error(r.Context(), w, http.StatusUnauthorized, "unauthorized", "invalid session")
		return
	}

	var data SnippetCreateInput
	if err := httpx.ParseJson(r, &data); err != nil {
		httpx.Error(r.Context(), w, http.StatusBadRequest, "invalid_request", "invalid JSON payload")
		return
	}

	createdSnippet, err := h.service.CreateSnippet(r.Context(), data, session)
	if err != nil {
		httpx.HandleError(w, r, err)
		return
	}

	httpx.Json(w, http.StatusCreated, toSnippetResponse(createdSnippet))
}

func (h *Handler) Delete(w http.ResponseWriter, r *http.Request) {
	sess, ok := session.GetSession(r.Context())
	if !ok {
		httpx.Error(r.Context(), w, http.StatusUnauthorized, "unauthorized", "invalid session")
		return
	}

	err := h.service.DeleteSnippet(r.Context(), r.PathValue("id"), sess)
	if err != nil {
		httpx.HandleError(w, r, err)
		return
	}

	httpx.NoContent(w, http.StatusNoContent)
}

func (h *Handler) Get(w http.ResponseWriter, r *http.Request) {
	snippet, err := h.service.GetSnippet(r.Context(), r.PathValue("id"))
	if err != nil {
		httpx.HandleError(w, r, err)
		return
	}

	httpx.Json(w, http.StatusOK, toSnippetResponse(snippet))
}

func (h *Handler) List(w http.ResponseWriter, r *http.Request) {
	page, pageSize := httpx.ParsePagination(r, 100)

	result, err := h.service.ListSnippets(r.Context(), page, pageSize)
	if err != nil {
		httpx.HandleError(w, r, err)
		return
	}

	httpx.Json(w, http.StatusOK, &app.Page[SnippetResponse]{
		Items:      toSnippetResponses(result.Items),
		TotalCount: result.TotalCount,
		Page:       result.Page,
		PageSize:   result.PageSize,
	})
}

func toSnippetResponse(snippet *database.Snippet) *SnippetResponse {
	return &SnippetResponse{
		ID:      snippet.ID,
		Title:   snippet.Title,
		Content: snippet.Content,
	}
}

func toSnippetResponses(snippets []*database.Snippet) []SnippetResponse {
	responses := make([]SnippetResponse, len(snippets))

	for i, snippet := range snippets {
		responses[i] = *toSnippetResponse(snippet)
	}

	return responses
}
