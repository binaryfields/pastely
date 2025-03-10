package dto

import (
	"pastely/internal/db"
	"time"
)

func (req *SnippetCreateRequest) ToSnippet(userID int64) *db.Snippet {
	now := time.Now()
	return &db.Snippet{
		Title:     req.Title,
		Content:   req.Content,
		UserID:    userID,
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
