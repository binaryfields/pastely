package snippet

import (
	"context"

	"pastely/internal/platform/database/sqlc"
)

type Repository interface {
	Create(ctx context.Context, snippet *sqlc.Snippet) error
	Update(ctx context.Context, snippet *sqlc.Snippet) error
	Delete(ctx context.Context, id string) error
	GetByID(ctx context.Context, id string) (*sqlc.Snippet, error)
	FindAll(ctx context.Context) ([]*sqlc.Snippet, error)
	CountByUser(ctx context.Context, userID int64) (int, error)
}
