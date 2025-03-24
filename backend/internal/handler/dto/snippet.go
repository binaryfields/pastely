package dto

import (
	"pastely/internal/db"
	"time"
)

type SnippetCreateRequest struct {
	Title     string `json:"title" validate:"required,min=1,max=50"`
	Content   string `json:"content" validate:"required,min=1,max=10000"`
	ExpiresAt int    `json:"expires_at" validate:"required,gt=0,lte=365"`
}

type SnippetResponse struct {
	ID      string `json:"id"`
	Title   string `json:"title"`
	Content string `json:"content"`
}

type SnippetsListResponse struct {
	Snippets []SnippetResponse `json:"snippets"`
}

func (req *SnippetCreateRequest) ToSnippet() *db.Snippet {
	now := time.Now()
	return &db.Snippet{
		Title:     req.Title,
		Content:   req.Content,
		UserID:    0,
		CreatedAt: now,
		ExpiresAt: now.AddDate(0, 0, req.ExpiresAt),
	}
}

func ToSnippetResponse(snippet *db.Snippet) *SnippetResponse {
	return &SnippetResponse{
		ID:      snippet.ID,
		Title:   snippet.Title,
		Content: snippet.Content,
	}
}

func ToSnippetsListResponse(snippets []*db.Snippet) *SnippetsListResponse {
	response := &SnippetsListResponse{
		Snippets: make([]SnippetResponse, 0, len(snippets)),
	}

	for _, snippet := range snippets {
		response.Snippets = append(response.Snippets, *ToSnippetResponse(snippet))
	}

	return response
}
