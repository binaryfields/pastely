package service

import (
	"context"
	"pastely/internal/db"
)

type SnippetService interface {
	GetSnippet(ctx context.Context, snippetID string) (*db.Snippet, error)
	CreateSnippet(ctx context.Context, snippet *db.Snippet) (*db.Snippet, error)
	DeleteSnippet(ctx context.Context, snippetID string) error
	ListSnippets(ctx context.Context) ([]*db.Snippet, error)
}
