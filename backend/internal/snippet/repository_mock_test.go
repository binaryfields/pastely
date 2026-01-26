package snippet

import (
	"context"

	"github.com/stretchr/testify/mock"
)

type SnippetRepositoryMock struct {
	mock.Mock
}

var _ Repository = (*SnippetRepositoryMock)(nil)

func (m *SnippetRepositoryMock) Create(ctx context.Context, s *Snippet) (*Snippet, error) {
	args := m.Called(ctx, s)
	if args.Get(0) == nil {
		return nil, args.Error(1)
	}
	return args.Get(0).(*Snippet), args.Error(1)
}

func (m *SnippetRepositoryMock) ByID(ctx context.Context, id string) (*Snippet, error) {
	args := m.Called(ctx, id)
	if args.Get(0) == nil {
		return nil, args.Error(1)
	}
	return args.Get(0).(*Snippet), args.Error(1)
}

func (m *SnippetRepositoryMock) ByIDWithAuthor(ctx context.Context, id string) (*SnippetWithAuthor, error) {
	args := m.Called(ctx, id)
	if args.Get(0) == nil {
		return nil, args.Error(1)
	}
	return args.Get(0).(*SnippetWithAuthor), args.Error(1)
}

func (m *SnippetRepositoryMock) List(ctx context.Context, params ListParams) ([]*SnippetWithAuthor, error) {
	args := m.Called(ctx, params)
	if args.Get(0) == nil {
		return nil, args.Error(1)
	}
	return args.Get(0).([]*SnippetWithAuthor), args.Error(1)
}

func (m *SnippetRepositoryMock) Count(ctx context.Context, username string) (int64, error) {
	args := m.Called(ctx, username)
	return args.Get(0).(int64), args.Error(1)
}

func (m *SnippetRepositoryMock) CountByUser(ctx context.Context, userID int64) (int64, error) {
	args := m.Called(ctx, userID)
	return args.Get(0).(int64), args.Error(1)
}

func (m *SnippetRepositoryMock) Delete(ctx context.Context, id string) error {
	args := m.Called(ctx, id)
	return args.Error(0)
}

func (m *SnippetRepositoryMock) DeleteExpired(ctx context.Context) (int64, error) {
	args := m.Called(ctx)
	return args.Get(0).(int64), args.Error(1)
}

func (m *SnippetRepositoryMock) IncrementViews(ctx context.Context, id string) error {
	args := m.Called(ctx, id)
	return args.Error(0)
}

func (m *SnippetRepositoryMock) CountLikes(ctx context.Context, id string) (int64, error) {
	args := m.Called(ctx, id)
	return args.Get(0).(int64), args.Error(1)
}

func (m *SnippetRepositoryMock) HasLiked(ctx context.Context, id string, userID int64) (bool, error) {
	args := m.Called(ctx, id, userID)
	return args.Get(0).(bool), args.Error(1)
}

func (m *SnippetRepositoryMock) Like(ctx context.Context, id string, userID int64) error {
	args := m.Called(ctx, id, userID)
	return args.Error(0)
}

func (m *SnippetRepositoryMock) Unlike(ctx context.Context, id string, userID int64) error {
	args := m.Called(ctx, id, userID)
	return args.Error(0)
}
