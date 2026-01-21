package auth

import (
	"context"

	"pastely/internal/platform/database"

	"github.com/stretchr/testify/mock"
)

type UserRepositoryMock struct {
	mock.Mock
}

var _ Repository = (*UserRepositoryMock)(nil)

func (m *UserRepositoryMock) GetUserByEmail(ctx context.Context, email string) (*database.User, error) {
	args := m.Called(ctx, email)
	if args.Get(0) == nil {
		return nil, args.Error(1)
	}
	return args.Get(0).(*database.User), args.Error(1)
}

func (m *UserRepositoryMock) CreateUser(ctx context.Context, arg *database.CreateUserParams) (*database.User, error) {
	args := m.Called(ctx, arg)
	if args.Get(0) == nil {
		return nil, args.Error(1)
	}
	return args.Get(0).(*database.User), args.Error(1)
}
