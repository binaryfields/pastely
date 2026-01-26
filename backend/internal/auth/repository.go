package auth

import "context"

type Repository interface {
	Create(ctx context.Context, u *User) (*User, error)
	ByEmail(ctx context.Context, email string) (*User, error)
}
