package snippet

import (
	"context"

	"pastely/internal/platform/database/sqlc"

	"github.com/stretchr/testify/mock"
)

type RepositoryMock struct {
	mock.Mock
}

func (m *RepositoryMock) Create(ctx context.Context, snippet *sqlc.Snippet) error {
	args := m.Called(ctx, snippet)
	return args.Error(0)
}

func (m *RepositoryMock) Update(ctx context.Context, snippet *sqlc.Snippet) error {
	args := m.Called(ctx, snippet)
	return args.Error(0)
}

func (m *RepositoryMock) Delete(ctx context.Context, id string) error {
	args := m.Called(ctx, id)
	return args.Error(0)
}

func (m *RepositoryMock) GetByID(ctx context.Context, id string) (*sqlc.Snippet, error) {
	args := m.Called(ctx, id)
	if args.Get(0) == nil {
		return nil, args.Error(1)
	}
	return args.Get(0).(*sqlc.Snippet), args.Error(1)
}

func (m *RepositoryMock) FindAll(ctx context.Context) ([]*sqlc.Snippet, error) {
	args := m.Called(ctx)
	if args.Get(0) == nil {
		return nil, args.Error(1)
	}
	return args.Get(0).([]*sqlc.Snippet), args.Error(1)
}

func (m *RepositoryMock) CountByUser(ctx context.Context, userID int64) (int, error) {
	args := m.Called(ctx, userID)
	return args.Int(0), args.Error(1)
}
