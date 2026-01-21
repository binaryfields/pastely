package snippet

import (
	"context"

	"pastely/internal/platform/database"
)

type Repository interface {
	GetSnippetByID(ctx context.Context, id string) (*database.Snippet, error)
	ListSnippets(ctx context.Context, arg *database.ListSnippetsParams) ([]*database.Snippet, error)
	CountSnippets(ctx context.Context) (int64, error)
	CountSnippetsByUser(ctx context.Context, userID int64) (int64, error)
	CreateSnippet(ctx context.Context, arg *database.CreateSnippetParams) (*database.Snippet, error)
	DeleteSnippet(ctx context.Context, id string) (int64, error)
	DeleteExpiredSnippets(ctx context.Context) (int64, error)
}
