package snippet

import (
	"time"

	"pastely/internal/platform/apperr"
)

type Snippet struct {
	ID        string
	UserID    int64
	Title     string
	Content   string
	Language  string
	Size      int32
	Views     int32
	ExpiresAt time.Time
	CreatedAt time.Time
}

type SnippetWithAuthor struct {
	Snippet
	Username string
}

// --- Service view models ---

type CreateSnippetInput struct {
	Title     string
	Content   string
	ExpiresAt int
	Language  string
}

type LikeState struct {
	Liked bool
	Likes int64
}

type SnippetDetail struct {
	View  *SnippetWithAuthor
	Likes int64
	Liked bool
}

var (
	ErrNotFound      = apperr.New(apperr.NotFound, "snippet not found")
	ErrForbidden     = apperr.New(apperr.Forbidden, "you do not own this snippet")
	ErrLimitExceeded = apperr.New(apperr.Conflict, "snippet limit reached")
)

var snippetSortFields = []string{"created_at", "views", "title"}
