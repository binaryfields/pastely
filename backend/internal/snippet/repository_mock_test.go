package snippet

import (
	"context"

	"pastely/internal/platform/database"

	"github.com/stretchr/testify/mock"
)

type SnippetRepositoryMock struct {
	mock.Mock
}

var _ Repository = (*SnippetRepositoryMock)(nil)

func (m *SnippetRepositoryMock) GetSnippetByID(ctx context.Context, id string) (*database.Snippet, error) {
	args := m.Called(ctx, id)
	if args.Get(0) == nil {
		return nil, args.Error(1)
	}
	return args.Get(0).(*database.Snippet), args.Error(1)
}

func (m *SnippetRepositoryMock) ListSnippets(ctx context.Context, arg *database.ListSnippetsParams) ([]*database.Snippet, error) {
	args := m.Called(ctx, arg)
	if args.Get(0) == nil {
		return nil, args.Error(1)
	}
	return args.Get(0).([]*database.Snippet), args.Error(1)
}

func (m *SnippetRepositoryMock) CountSnippets(ctx context.Context) (int64, error) {
	args := m.Called(ctx)
	return args.Get(0).(int64), args.Error(1)
}

func (m *SnippetRepositoryMock) CountSnippetsByUser(ctx context.Context, userID int64) (int64, error) {
	args := m.Called(ctx, userID)
	return args.Get(0).(int64), args.Error(1)
}

func (m *SnippetRepositoryMock) CreateSnippet(ctx context.Context, arg *database.CreateSnippetParams) (*database.Snippet, error) {
	args := m.Called(ctx, arg)
	if args.Get(0) == nil {
		return nil, args.Error(1)
	}
	return args.Get(0).(*database.Snippet), args.Error(1)
}

func (m *SnippetRepositoryMock) DeleteSnippet(ctx context.Context, id string) (int64, error) {
	args := m.Called(ctx, id)
	return args.Get(0).(int64), args.Error(1)
}

func (m *SnippetRepositoryMock) DeleteExpiredSnippets(ctx context.Context) (int64, error) {
	args := m.Called(ctx)
	return args.Get(0).(int64), args.Error(1)
}
