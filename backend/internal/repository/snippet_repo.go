package repository

import (
	"context"
	"pastely/internal/model"
)

type SnippetRepo interface {
	GetByID(ctx context.Context, id model.SnippetID) (*model.Snippet, error)
	Create(ctx context.Context, snippet *model.Snippet) error
	Update(ctx context.Context, snippet *model.Snippet) error
	Delete(ctx context.Context, id model.SnippetID) error
	CountByUser(ctx context.Context, userID uint) (int, error)
	FindAll(ctx context.Context) ([]*model.Snippet, error)
}
