package repository

import (
	"context"
	"pastely/internal/db"
)

type SnippetRepo interface {
	GetByID(ctx context.Context, id string) (*db.Snippet, error)
	Create(ctx context.Context, snippet *db.Snippet) error
	Update(ctx context.Context, snippet *db.Snippet) error
	Delete(ctx context.Context, id string) error
	CountByUser(ctx context.Context, userID int64) (int, error)
	FindAll(ctx context.Context) ([]*db.Snippet, error)
}
