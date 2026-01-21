package auth

import (
	"context"
	"pastely/internal/platform/database"
)

type Repository interface {
	GetUserByEmail(ctx context.Context, email string) (*database.User, error)
	CreateUser(ctx context.Context, arg *database.CreateUserParams) (*database.User, error)
}
