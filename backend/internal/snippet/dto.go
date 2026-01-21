package snippet

import (
	"pastely/internal/platform/database"
	"time"
)

type SnippetCreateInput struct {
	Title     string `json:"title" validate:"required,min=1,max=100"`
	Content   string `json:"content" validate:"required,min=1,max=65536"`
	ExpiresAt int    `json:"expires_at" validate:"required,gt=0,lte=365"`
	Language  string `json:"language" validate:"max=50"`
}

type SnippetResponse struct {
	ID        string    `json:"id"`
	Username  string    `json:"username"`
	Title     string    `json:"title"`
	Content   string    `json:"content"`
	Language  string    `json:"language"`
	Size      int32     `json:"size"`
	Views     int32     `json:"views"`
	Likes     int64     `json:"likes"`
	Liked     bool      `json:"liked"`
	CreatedAt time.Time `json:"created_at"`
}

type SnippetDetail struct {
	Row   *database.GetSnippetWithAuthorRow
	Likes int64
	Liked bool
}
