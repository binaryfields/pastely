package repository

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	ierr "pastely/internal/errors"
	"pastely/internal/model"
)

type snippetDBRepo struct {
	db *sql.DB
}

func (r *snippetDBRepo) GetByID(ctx context.Context, id model.SnippetID) (*model.Snippet, error) {
	const query = `
        SELECT id, title, content, user_id, expires_at, created_at
        FROM snippets
        WHERE id = $1`

	snippet := &model.Snippet{}
	err := r.db.QueryRowContext(ctx, query, id).Scan(
		&snippet.ID,
		&snippet.Title,
		&snippet.Content,
		&snippet.UserID,
		&snippet.ExpiresAt,
		&snippet.CreatedAt,
	)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, fmt.Errorf("get snippet %s: %w", id, ierr.ErrNotFound)
		}
		return nil, fmt.Errorf("get snippet %s: %w", id, err)
	}

	return snippet, nil
}

func (r *snippetDBRepo) Create(ctx context.Context, snippet *model.Snippet) error {
	if err := snippet.Validate(); err != nil {
		return err
	}

	const query = `
        INSERT INTO snippets (id, title, content, user_id, expires_at, created_at)
        VALUES ($1, $2, $3, $4, $5, $6)`

	_, err := r.db.ExecContext(ctx, query,
		snippet.ID,
		snippet.Title,
		snippet.Content,
		snippet.UserID,
		snippet.ExpiresAt,
		snippet.CreatedAt,
	)
	if err != nil {
		return fmt.Errorf("create snippet: %w", err)
	}

	return nil
}

func (r *snippetDBRepo) Update(ctx context.Context, snippet *model.Snippet) error {
	if err := snippet.Validate(); err != nil {
		return err
	}

	const query = `
        UPDATE snippets
        SET title = $1, content = $2, user_id = $3, expires_at = $4, created_at = $5
        WHERE id = $6`

	result, err := r.db.ExecContext(ctx, query,
		snippet.Title,
		snippet.Content,
		snippet.UserID,
		snippet.ExpiresAt,
		snippet.CreatedAt,
		snippet.ID,
	)
	if err != nil {
		return fmt.Errorf("update snippet %s: %w", snippet.ID, err)
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return fmt.Errorf("get rows affected: %w", err)
	}

	if rowsAffected == 0 {
		return fmt.Errorf("update snippet %s: %w", snippet.ID, ierr.ErrNotFound)
	}

	return nil
}

func (r *snippetDBRepo) Delete(ctx context.Context, id model.SnippetID) error {
	const query = `
        DELETE FROM snippets
        WHERE id = $1`

	result, err := r.db.ExecContext(ctx, query, id)
	if err != nil {
		return fmt.Errorf("delete snippet %s: %w", id, err)
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return fmt.Errorf("get rows affected: %w", err)
	}

	if rowsAffected == 0 {
		return fmt.Errorf("delete snippet %s: %w", id, ierr.ErrNotFound)
	}

	return nil
}

func (r *snippetDBRepo) CountByUser(ctx context.Context, userID uint) (int, error) {
	const query = `
        SELECT COUNT(*)
        FROM snippets
        WHERE user_id = $1`

	var count int
	err := r.db.QueryRowContext(ctx, query, userID).Scan(&count)
	if err != nil {
		return 0, fmt.Errorf("count snippets for user %d: %w", userID, err)
	}

	return count, nil
}

func (r *snippetDBRepo) FindAll(ctx context.Context) ([]*model.Snippet, error) {
	const query = `
        SELECT id, title, content, user_id, expires_at, created_at
        FROM snippets
        ORDER BY created_at DESC`

	rows, err := r.db.QueryContext(ctx, query)
	if err != nil {
		return nil, fmt.Errorf("list all snippets: %w", err)
	}
	defer rows.Close()

	snippets := make([]*model.Snippet, 0)
	for rows.Next() {
		snippet := &model.Snippet{}
		err := rows.Scan(&snippet.ID, &snippet.Title, &snippet.Content, &snippet.UserID, &snippet.ExpiresAt, &snippet.CreatedAt)
		if err != nil {
			return nil, fmt.Errorf("read snippet row: %w", err)
		}
		snippets = append(snippets, snippet)
	}

	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("iterate snippet rows: %w", err)
	}

	return snippets, nil
}

func NewSnippetDBRepo(db *sql.DB) SnippetRepo {
	return &snippetDBRepo{
		db: db,
	}
}
