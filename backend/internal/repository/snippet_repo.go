package repository

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"pastely/internal/db"
	ierrors "pastely/internal/errors"
)

type SnippetRepo interface {
	Create(ctx context.Context, snippet *db.Snippet) error
	Update(ctx context.Context, snippet *db.Snippet) error
	Delete(ctx context.Context, id string) error
	GetByID(ctx context.Context, id string) (*db.Snippet, error)
	FindAll(ctx context.Context) ([]*db.Snippet, error)
	CountByUser(ctx context.Context, userID int64) (int, error)
}

type snippetDBRepo struct {
	queries *db.Queries
}

func NewSnippetRepo(dbconn *sql.DB) *snippetDBRepo {
	return &snippetDBRepo{
		queries: db.New(dbconn),
	}
}

func (r *snippetDBRepo) Create(ctx context.Context, snippet *db.Snippet) error {
	if err := r.validate(snippet); err != nil {
		return err
	}

	err := r.queries.CreateSnippet(ctx, &db.CreateSnippetParams{
		ID:        snippet.ID,
		Title:     snippet.Title,
		Content:   snippet.Content,
		UserID:    snippet.UserID,
		ExpiresAt: snippet.ExpiresAt,
		CreatedAt: snippet.CreatedAt,
	})
	if err != nil {
		return err
	}

	return nil
}

func (r *snippetDBRepo) Update(ctx context.Context, snippet *db.Snippet) error {
	if err := r.validate(snippet); err != nil {
		return err
	}

	err := r.queries.UpdateSnippet(ctx, &db.UpdateSnippetParams{
		ID:        snippet.ID,
		Title:     snippet.Title,
		Content:   snippet.Content,
		UserID:    snippet.UserID,
		ExpiresAt: snippet.ExpiresAt,
		CreatedAt: snippet.CreatedAt,
	})
	if err != nil {
		return err
	}

	return nil
}

func (r *snippetDBRepo) Delete(ctx context.Context, id string) error {
	err := r.queries.DeleteSnippet(ctx, id)
	if err != nil {
		return err
	}

	return nil
}

func (r *snippetDBRepo) GetByID(ctx context.Context, id string) (*db.Snippet, error) {
	snippet, err := r.queries.GetSnippetByID(ctx, id)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, fmt.Errorf("get snippet %s: %w", id, ierrors.ErrNotFound)
		}
		return nil, err
	}

	return snippet, nil
}

func (r *snippetDBRepo) FindAll(ctx context.Context) ([]*db.Snippet, error) {
	snippets, err := r.queries.ListSnippets(ctx)
	if err != nil {
		return nil, err
	}
	return snippets, nil
}

func (r *snippetDBRepo) CountByUser(ctx context.Context, userID int64) (int, error) {
	count, err := r.queries.CountSnippetsByUser(ctx, int64(userID))
	if err != nil {
		return 0, err
	}

	return int(count), nil
}

func (r *snippetDBRepo) validate(s *db.Snippet) error {
	if s.ID == "" {
		return ierrors.ErrValidation
	}
	if s.Title == "" {
		return ierrors.ErrValidation
	}
	if s.Content == "" {
		return ierrors.ErrValidation
	}
	if s.CreatedAt.IsZero() {
		return ierrors.ErrValidation
	}
	if s.ExpiresAt.IsZero() {
		return ierrors.ErrValidation
	}
	return nil
}
