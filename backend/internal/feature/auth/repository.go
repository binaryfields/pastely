package auth

import (
	"context"

	"pastely/internal/platform/database/sqlc"
)

type Repository interface {
	Create(ctx context.Context, user *sqlc.User) error
	Update(ctx context.Context, user *sqlc.User) error
	Delete(ctx context.Context, id int64) error
	GetByID(ctx context.Context, id int64) (*sqlc.User, error)
	GetByEmail(ctx context.Context, email string) (*sqlc.User, error)
}
