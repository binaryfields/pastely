package auth

import (
	"context"
	"database/sql"
	"errors"
	"fmt"

	"pastely/internal/domain"
	"pastely/internal/platform/database/sqlc"
)

type PostgresRepository struct {
	queries *sqlc.Queries
}

func NewPostgresRepository(db *sql.DB) *PostgresRepository {
	return &PostgresRepository{
		queries: sqlc.New(db),
	}
}

func (r *PostgresRepository) Create(ctx context.Context, user *sqlc.User) error {
	if err := r.validate(user); err != nil {
		return err
	}

	err := r.queries.CreateUser(ctx, &sqlc.CreateUserParams{
		Email:     user.Email,
		Password:  user.Password,
		Name:      user.Name,
		CreatedAt: user.CreatedAt,
		UpdatedAt: user.UpdatedAt,
	})
	if err != nil {
		return err
	}

	return nil
}

func (r *PostgresRepository) Update(ctx context.Context, user *sqlc.User) error {
	if err := r.validate(user); err != nil {
		return err
	}

	err := r.queries.UpdateUser(ctx, &sqlc.UpdateUserParams{
		ID:        user.ID,
		Email:     user.Email,
		Password:  user.Password,
		Name:      user.Name,
		UpdatedAt: user.UpdatedAt,
	})
	if err != nil {
		return err
	}

	return nil
}

func (r *PostgresRepository) Delete(ctx context.Context, id int64) error {
	err := r.queries.DeleteUser(ctx, id)
	if err != nil {
		return err
	}

	return nil
}

func (r *PostgresRepository) GetByID(ctx context.Context, id int64) (*sqlc.User, error) {
	user, err := r.queries.GetUserByID(ctx, id)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, fmt.Errorf("get user by id %d: %w", id, domain.ErrNotFound)
		}
		return nil, err
	}

	return user, nil
}

func (r *PostgresRepository) GetByEmail(ctx context.Context, email string) (*sqlc.User, error) {
	user, err := r.queries.GetUserByEmail(ctx, email)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, fmt.Errorf("get user by email %s: %w", email, domain.ErrNotFound)
		}
		return nil, err
	}

	return user, nil
}

func (r *PostgresRepository) validate(user *sqlc.User) error {
	if user.Email == "" {
		return fmt.Errorf("email cannot be empty: %w", domain.ErrValidation)
	}
	if user.Password == "" && user.ID == 0 {
		return fmt.Errorf("password cannot be empty for new users: %w", domain.ErrValidation)
	}
	return nil
}
