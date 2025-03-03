package service

import (
	"context"
	"pastely/internal/model"
)

type SnippetService interface {
	GetSnippet(ctx context.Context, snippetID model.SnippetID) (*model.Snippet, error)
	CreateSnippet(ctx context.Context, snippet *model.Snippet) (*model.Snippet, error)
	DeleteSnippet(ctx context.Context, snippetID model.SnippetID) error
	ListSnippets(ctx context.Context) ([]*model.Snippet, error)
}
