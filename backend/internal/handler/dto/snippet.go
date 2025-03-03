package dto

type SnippetCreateRequest struct {
	Title     string `json:"title" validate:"required,min=1,max=50"`
	Content   string `json:"content"`
	ExpiresAt int    `json:"expires_at"`
}
