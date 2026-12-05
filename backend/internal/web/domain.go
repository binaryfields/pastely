package web

import (
	"context"
	"time"

	"pastely/internal/platform/apperr"
)

// Snippet is what the web slice needs to render a shared link. The composition root adapts the
// snippet feature to SnippetSource; this slice never imports it (backend ARCHITECTURE.md).
type Snippet struct {
	ID        string
	Username  string
	Title     string
	Content   string
	Language  string
	Size      int32
	Views     int32
	Likes     int64
	CreatedAt time.Time
}

// SnippetSource loads a snippet for a shared link. countView is false for link-preview crawlers
// and HEAD requests. It returns ErrNotFound for missing or expired snippets.
type SnippetSource interface {
	Snippet(ctx context.Context, id string, countView bool) (*Snippet, error)
}

var ErrNotFound = apperr.New(apperr.NotFound, "snippet not found")
