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

var snippetSortColumns = []string{"created_at", "views", "title"}

func RegisterRoutes(mux *http.ServeMux, h *Handler, authMW middleware.Middleware, optionalAuthMW middleware.Middleware) {
	mux.HandleFunc("GET /v1/snippets", h.List)
	mux.Handle("GET /v1/snippets/{id}", optionalAuthMW(http.HandlerFunc(h.Get)))
	mux.HandleFunc("GET /v1/users/{username}/snippets", h.ListByUsername)

	mux.Handle("POST /v1/snippets", authMW(http.HandlerFunc(h.Create)))
	mux.Handle("DELETE /v1/snippets/{id}", authMW(http.HandlerFunc(h.Delete)))
	mux.Handle("POST /v1/snippets/{id}/like", authMW(http.HandlerFunc(h.ToggleLike)))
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

	httpx.Json(w, http.StatusCreated, toSnippetResponseFromSnippet(createdSnippet, session.Username))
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
	var userID *int64
	if sess, ok := session.GetSession(r.Context()); ok {
		userID = &sess.UserID
	}

	detail, err := h.service.GetSnippet(r.Context(), r.PathValue("id"), userID)
	if err != nil {
		httpx.HandleError(w, r, err)
		return
	}

	httpx.Json(w, http.StatusOK, toSnippetResponseFromDetail(detail))
}

func (h *Handler) ToggleLike(w http.ResponseWriter, r *http.Request) {
	sess, ok := session.GetSession(r.Context())
	if !ok {
		httpx.Error(r.Context(), w, http.StatusUnauthorized, "unauthorized", "invalid session")
		return
	}

	liked, err := h.service.ToggleLike(r.Context(), r.PathValue("id"), sess.UserID)
	if err != nil {
		httpx.HandleError(w, r, err)
		return
	}

	httpx.Json(w, http.StatusOK, map[string]bool{"liked": liked})
}

func (h *Handler) List(w http.ResponseWriter, r *http.Request) {
	h.listSnippets(w, r, "")
}

func (h *Handler) ListByUsername(w http.ResponseWriter, r *http.Request) {
	h.listSnippets(w, r, r.PathValue("username"))
}

func (h *Handler) listSnippets(w http.ResponseWriter, r *http.Request, username string) {
	page, pageSize := httpx.ParsePagination(r, 100)
	sort := httpx.ParseSort(r, snippetSortColumns, "created_at", "desc")

	result, err := h.service.ListSnippets(r.Context(), username, page, pageSize, sort)
	if err != nil {
		httpx.HandleError(w, r, err)
		return
	}

	responses := make([]SnippetResponse, len(result.Items))
	for i, s := range result.Items {
		responses[i] = SnippetResponse{
			ID:        s.ID,
			Username:  s.Username,
			Title:     s.Title,
			Content:   s.Content,
			Language:  s.Language,
			Views:     s.Views,
			Size:      s.Size,
			CreatedAt: s.CreatedAt.Time,
		}
	}

	httpx.Json(w, http.StatusOK, &app.Page[SnippetResponse]{
		Items:      responses,
		TotalCount: result.TotalCount,
		Page:       result.Page,
		PageSize:   result.PageSize,
	})
}

func toSnippetResponseFromDetail(detail *SnippetDetail) *SnippetResponse {
	return &SnippetResponse{
		ID:        detail.Row.ID,
		Username:  detail.Row.Username,
		Title:     detail.Row.Title,
		Content:   detail.Row.Content,
		Language:  detail.Row.Language,
		Size:      detail.Row.Size,
		Views:     detail.Row.Views,
		Likes:     detail.Likes,
		Liked:     detail.Liked,
		CreatedAt: detail.Row.CreatedAt.Time,
	}
}

func toSnippetResponseFromSnippet(snippet *database.Snippet, username string) *SnippetResponse {
	return &SnippetResponse{
		ID:        snippet.ID,
		Username:  username,
		Title:     snippet.Title,
		Content:   snippet.Content,
		Language:  snippet.Language,
		Size:      snippet.Size,
		Views:     snippet.Views,
		CreatedAt: snippet.CreatedAt.Time,
	}
}
