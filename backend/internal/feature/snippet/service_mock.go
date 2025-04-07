package snippet

import (
	"context"

	"pastely/internal/platform/database/sqlc"

	"github.com/stretchr/testify/mock"
)

type ServiceMock struct {
	mock.Mock
}

func (m *ServiceMock) GetSnippet(ctx context.Context, snippetID string) (*sqlc.Snippet, error) {
	args := m.Called(ctx, snippetID)
	if args.Get(0) == nil {
		return nil, args.Error(1)
	}
	return args.Get(0).(*sqlc.Snippet), args.Error(1)
}

func (m *ServiceMock) CreateSnippet(ctx context.Context, snippet *sqlc.Snippet) (*sqlc.Snippet, error) {
	args := m.Called(ctx, snippet)
	if args.Get(0) == nil {
		return nil, args.Error(1)
	}
	return args.Get(0).(*sqlc.Snippet), args.Error(1)
}

func (m *ServiceMock) DeleteSnippet(ctx context.Context, snippet *sqlc.Snippet) error {
	args := m.Called(ctx, snippet)
	return args.Error(0)
}

func (m *ServiceMock) ListSnippets(ctx context.Context) ([]*sqlc.Snippet, error) {
	args := m.Called(ctx)
	if args.Get(0) == nil {
		return nil, args.Error(1)
	}
	return args.Get(0).([]*sqlc.Snippet), args.Error(1)
}
