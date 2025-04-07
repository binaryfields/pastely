package snippet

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

func (r *PostgresRepository) Create(ctx context.Context, snippet *sqlc.Snippet) error {
	if err := r.validate(snippet); err != nil {
		return err
	}

	err := r.queries.CreateSnippet(ctx, &sqlc.CreateSnippetParams{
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

func (r *PostgresRepository) Update(ctx context.Context, snippet *sqlc.Snippet) error {
	if err := r.validate(snippet); err != nil {
		return err
	}

	err := r.queries.UpdateSnippet(ctx, &sqlc.UpdateSnippetParams{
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

func (r *PostgresRepository) Delete(ctx context.Context, id string) error {
	err := r.queries.DeleteSnippet(ctx, id)
	if err != nil {
		return err
	}

	return nil
}

func (r *PostgresRepository) GetByID(ctx context.Context, id string) (*sqlc.Snippet, error) {
	snippet, err := r.queries.GetSnippetByID(ctx, id)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, fmt.Errorf("get snippet %s: %w", id, domain.ErrNotFound)
		}
		return nil, err
	}

	return snippet, nil
}

func (r *PostgresRepository) FindAll(ctx context.Context) ([]*sqlc.Snippet, error) {
	snippets, err := r.queries.ListSnippets(ctx)
	if err != nil {
		return nil, err
	}
	return snippets, nil
}

func (r *PostgresRepository) CountByUser(ctx context.Context, userID int64) (int, error) {
	count, err := r.queries.CountSnippetsByUser(ctx, int64(userID))
	if err != nil {
		return 0, err
	}

	return int(count), nil
}

func (r *PostgresRepository) validate(s *sqlc.Snippet) error {
	if s.ID == "" {
		return domain.ErrValidation
	}
	if s.Title == "" {
		return domain.ErrValidation
	}
	if s.Content == "" {
		return domain.ErrValidation
	}
	if s.CreatedAt.IsZero() {
		return domain.ErrValidation
	}
	if s.ExpiresAt.IsZero() {
		return domain.ErrValidation
	}
	return nil
}
