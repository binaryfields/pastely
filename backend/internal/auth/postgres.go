package auth

import (
	"context"
	"errors"
	"fmt"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"

	"pastely/internal/auth/authdb"
)

const (
	uniqueViolationCode    = "23505"
	constraintUserEmail    = "users_email_key"
	constraintUserUsername = "idx_users_username"
)

type PostgresRepository struct {
	q *authdb.Queries
}

func NewPostgresRepository(db authdb.DBTX) *PostgresRepository {
	return &PostgresRepository{q: authdb.New(db)}
}

var _ Repository = (*PostgresRepository)(nil)

func (r *PostgresRepository) Create(ctx context.Context, u *User) (*User, error) {
	row, err := r.q.CreateUser(ctx, &authdb.CreateUserParams{
		Email:    u.Email,
		Password: u.PasswordHash,
		Username: u.Username,
	})
	if err != nil {
		var pgErr *pgconn.PgError
		if errors.As(err, &pgErr) && pgErr.Code == uniqueViolationCode {
			switch pgErr.ConstraintName {
			case constraintUserEmail:
				return nil, ErrEmailTaken
			case constraintUserUsername:
				return nil, ErrUsernameTaken
			}
		}
		return nil, fmt.Errorf("create user: %w", err)
	}
	return toUser(row), nil
}

func (r *PostgresRepository) ByEmail(ctx context.Context, email string) (*User, error) {
	row, err := r.q.GetUserByEmail(ctx, email)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrUserNotFound
		}
		return nil, fmt.Errorf("get user by email: %w", err)
	}
	return toUser(row), nil
}

func toUser(u *authdb.User) *User {
	return &User{
		ID:           u.ID,
		Email:        u.Email,
		Username:     u.Username,
		PasswordHash: u.Password,
		CreatedAt:    u.CreatedAt,
		UpdatedAt:    u.UpdatedAt,
	}
}
