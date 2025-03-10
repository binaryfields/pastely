package dto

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
