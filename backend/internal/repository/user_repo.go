package repository

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"pastely/internal/db"
	ierrors "pastely/internal/errors"
)

type UserRepo interface {
	Create(ctx context.Context, user *db.User) error
	Update(ctx context.Context, user *db.User) error
	Delete(ctx context.Context, id int64) error
	GetByID(ctx context.Context, id int64) (*db.User, error)
	GetByEmail(ctx context.Context, email string) (*db.User, error)
}

type userDBRepo struct {
	queries *db.Queries
}

func NewUserRepo(dbconn *sql.DB) UserRepo {
	return &userDBRepo{
		queries: db.New(dbconn),
	}
}

func (r *userDBRepo) Create(ctx context.Context, user *db.User) error {
	if err := r.validate(user); err != nil {
		return err
	}

	err := r.queries.CreateUser(ctx, &db.CreateUserParams{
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

func (r *userDBRepo) Update(ctx context.Context, user *db.User) error {
	if err := r.validate(user); err != nil {
		return err
	}

	err := r.queries.UpdateUser(ctx, &db.UpdateUserParams{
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

func (r *userDBRepo) Delete(ctx context.Context, id int64) error {
	err := r.queries.DeleteUser(ctx, id)
	if err != nil {
		return err
	}

	return nil
}

func (r *userDBRepo) GetByID(ctx context.Context, id int64) (*db.User, error) {
	user, err := r.queries.GetUserByID(ctx, id)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, fmt.Errorf("get user by id%d: %w", id, ierrors.ErrNotFound)
		}
		return nil, err
	}

	return user, nil
}

func (r *userDBRepo) GetByEmail(ctx context.Context, email string) (*db.User, error) {
	user, err := r.queries.GetUserByEmail(ctx, email)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, fmt.Errorf("get user by email %s: %w", email, ierrors.ErrNotFound)
		}
		return nil, err
	}

	return user, nil
}

func (r *userDBRepo) validate(user *db.User) error {
	if user.Email == "" {
		return fmt.Errorf("email cannot be empty: %w", ierrors.ErrValidation)
	}
	if user.Password == "" && user.ID == 0 {
		return fmt.Errorf("password cannot be empty for new users: %w", ierrors.ErrValidation)
	}
	return nil
}
