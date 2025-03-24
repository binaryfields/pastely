package repository

import (
	"context"
	"pastely/internal/db"

	"github.com/stretchr/testify/mock"
)

type SnippetRepoMock struct {
	mock.Mock
}

func (m *SnippetRepoMock) Create(ctx context.Context, snippet *db.Snippet) error {
	args := m.Called(ctx, snippet)
	return args.Error(0)
}

func (m *SnippetRepoMock) Update(ctx context.Context, snippet *db.Snippet) error {
	args := m.Called(ctx, snippet)
	return args.Error(0)
}

func (m *SnippetRepoMock) Delete(ctx context.Context, id string) error {
	args := m.Called(ctx, id)
	return args.Error(0)
}

func (m *SnippetRepoMock) GetByID(ctx context.Context, id string) (*db.Snippet, error) {
	args := m.Called(ctx, id)
	if args.Get(0) == nil {
		return nil, args.Error(1)
	}
	return args.Get(0).(*db.Snippet), args.Error(1)
}

func (m *SnippetRepoMock) FindAll(ctx context.Context) ([]*db.Snippet, error) {
	args := m.Called(ctx)
	if args.Get(0) == nil {
		return nil, args.Error(1)
	}
	return args.Get(0).([]*db.Snippet), args.Error(1)
}

func (m *SnippetRepoMock) CountByUser(ctx context.Context, userID int64) (int, error) {
	args := m.Called(ctx, userID)
	return args.Int(0), args.Error(1)
}
