package service

import (
	"context"
	"pastely/internal/db"

	"github.com/stretchr/testify/mock"
)

type SnippetServiceMock struct {
	mock.Mock
}

func (m *SnippetServiceMock) GetSnippet(ctx context.Context, snippetID string) (*db.Snippet, error) {
	args := m.Called(ctx, snippetID)
	if args.Get(0) == nil {
		return nil, args.Error(1)
	}
	return args.Get(0).(*db.Snippet), args.Error(1)
}

func (m *SnippetServiceMock) CreateSnippet(ctx context.Context, snippet *db.Snippet) (*db.Snippet, error) {
	args := m.Called(ctx, snippet)
	if args.Get(0) == nil {
		return nil, args.Error(1)
	}
	return args.Get(0).(*db.Snippet), args.Error(1)
}

func (m *SnippetServiceMock) DeleteSnippet(ctx context.Context, snippetID string) error {
	args := m.Called(ctx, snippetID)
	return args.Error(0)
}

func (m *SnippetServiceMock) ListSnippets(ctx context.Context) ([]*db.Snippet, error) {
	args := m.Called(ctx)
	if args.Get(0) == nil {
		return nil, args.Error(1)
	}
	return args.Get(0).([]*db.Snippet), args.Error(1)
}
