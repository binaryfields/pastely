package snippet

import (
	"time"

	"pastely/internal/platform/database/sqlc"
)

type CreateRequest struct {
	Title     string `json:"title" validate:"required,min=1,max=50"`
	Content   string `json:"content" validate:"required,min=1,max=10000"`
	ExpiresAt int    `json:"expires_at" validate:"required,gt=0,lte=365"`
}

type Response struct {
	ID      string `json:"id"`
	Title   string `json:"title"`
	Content string `json:"content"`
}

type ListResponse struct {
	Snippets []Response `json:"snippets"`
}

func (req *CreateRequest) ToSnippet() *sqlc.Snippet {
	now := time.Now()
	return &sqlc.Snippet{
		Title:     req.Title,
		Content:   req.Content,
		UserID:    0,
		CreatedAt: now,
		ExpiresAt: now.AddDate(0, 0, req.ExpiresAt),
	}
}

func ToResponse(snippet *sqlc.Snippet) *Response {
	return &Response{
		ID:      snippet.ID,
		Title:   snippet.Title,
		Content: snippet.Content,
	}
}

func ToListResponse(snippets []*sqlc.Snippet) *ListResponse {
	response := &ListResponse{
		Snippets: make([]Response, 0, len(snippets)),
	}

	for _, snippet := range snippets {
		response.Snippets = append(response.Snippets, *ToResponse(snippet))
	}

	return response
}
