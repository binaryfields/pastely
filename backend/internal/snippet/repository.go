package snippet

import (
	"context"

	"pastely/internal/platform/database"
)

type Repository interface {
	GetSnippetByID(ctx context.Context, id string) (*database.Snippet, error)
	GetSnippetWithAuthor(ctx context.Context, id string) (*database.GetSnippetWithAuthorRow, error)
	ListSnippets(ctx context.Context, arg *database.ListSnippetsParams) ([]*database.ListSnippetsRow, error)
	CountSnippets(ctx context.Context, username string) (int64, error)
	CountSnippetsByUser(ctx context.Context, userID int64) (int64, error)
	CreateSnippet(ctx context.Context, arg *database.CreateSnippetParams) (*database.Snippet, error)
	DeleteSnippet(ctx context.Context, id string) (int64, error)
	DeleteExpiredSnippets(ctx context.Context) (int64, error)
	IncrementSnippetViews(ctx context.Context, id string) (int64, error)
	LikeSnippet(ctx context.Context, arg *database.LikeSnippetParams) error
	UnlikeSnippet(ctx context.Context, arg *database.UnlikeSnippetParams) (int64, error)
	CountSnippetLikes(ctx context.Context, snippetID string) (int64, error)
	HasUserLikedSnippet(ctx context.Context, arg *database.HasUserLikedSnippetParams) (bool, error)
}
