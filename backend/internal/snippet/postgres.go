package snippet

import (
	"context"
	"errors"
	"fmt"

	"github.com/jackc/pgx/v5"

	"pastely/internal/snippet/snippetdb"
)

type PostgresRepository struct {
	q *snippetdb.Queries
}

func NewPostgresRepository(db snippetdb.DBTX) *PostgresRepository {
	return &PostgresRepository{q: snippetdb.New(db)}
}

var _ Repository = (*PostgresRepository)(nil)

func (r *PostgresRepository) Create(ctx context.Context, s *Snippet) (*Snippet, error) {
	row, err := r.q.CreateSnippet(ctx, &snippetdb.CreateSnippetParams{
		ID:        s.ID,
		UserID:    s.UserID,
		Title:     s.Title,
		Content:   s.Content,
		Language:  s.Language,
		Size:      s.Size,
		ExpiresAt: s.ExpiresAt,
	})
	if err != nil {
		return nil, fmt.Errorf("create snippet: %w", err)
	}
	return toSnippet(row), nil
}

func (r *PostgresRepository) ByID(ctx context.Context, id string) (*Snippet, error) {
	row, err := r.q.GetSnippetByID(ctx, id)
	if err != nil {
		return nil, mapNotFound(err)
	}
	return toSnippet(row), nil
}

func (r *PostgresRepository) ByIDWithAuthor(ctx context.Context, id string) (*SnippetWithAuthor, error) {
	row, err := r.q.GetSnippetWithAuthor(ctx, id)
	if err != nil {
		return nil, mapNotFound(err)
	}
	return toSnippetWithAuthor(row), nil
}

func (r *PostgresRepository) List(ctx context.Context, p ListParams) ([]*SnippetWithAuthor, error) {
	rows, err := r.q.ListSnippets(ctx, &snippetdb.ListSnippetsParams{
		Limit:     p.Limit,
		Offset:    p.Offset,
		Username:  p.Username,
		SortBy:    p.SortBy,
		SortOrder: p.SortOrder,
	})
	if err != nil {
		return nil, fmt.Errorf("list snippets: %w", err)
	}
	out := make([]*SnippetWithAuthor, len(rows))
	for i, row := range rows {
		out[i] = toSnippetWithAuthorFromList(row)
	}
	return out, nil
}

func (r *PostgresRepository) Count(ctx context.Context, username string) (int64, error) {
	return r.q.CountSnippets(ctx, username)
}

func (r *PostgresRepository) CountByUser(ctx context.Context, userID int64) (int64, error) {
	return r.q.CountSnippetsByUser(ctx, userID)
}

func (r *PostgresRepository) Delete(ctx context.Context, id string) error {
	_, err := r.q.DeleteSnippet(ctx, id)
	return err
}

func (r *PostgresRepository) DeleteExpired(ctx context.Context) (int64, error) {
	return r.q.DeleteExpiredSnippets(ctx)
}

func (r *PostgresRepository) IncrementViews(ctx context.Context, id string) error {
	_, err := r.q.IncrementSnippetViews(ctx, id)
	return err
}

func (r *PostgresRepository) CountLikes(ctx context.Context, id string) (int64, error) {
	return r.q.CountSnippetLikes(ctx, id)
}

func (r *PostgresRepository) HasLiked(ctx context.Context, id string, userID int64) (bool, error) {
	return r.q.HasUserLikedSnippet(ctx, &snippetdb.HasUserLikedSnippetParams{
		SnippetID: id,
		UserID:    userID,
	})
}

func (r *PostgresRepository) Like(ctx context.Context, id string, userID int64) error {
	return r.q.LikeSnippet(ctx, &snippetdb.LikeSnippetParams{
		SnippetID: id,
		UserID:    userID,
	})
}

func (r *PostgresRepository) Unlike(ctx context.Context, id string, userID int64) error {
	_, err := r.q.UnlikeSnippet(ctx, &snippetdb.UnlikeSnippetParams{
		SnippetID: id,
		UserID:    userID,
	})
	return err
}

// --- driver → domain mapping ---

func mapNotFound(err error) error {
	if errors.Is(err, pgx.ErrNoRows) {
		return ErrNotFound
	}
	return err
}

func toSnippet(s *snippetdb.Snippet) *Snippet {
	return &Snippet{
		ID:        s.ID,
		UserID:    s.UserID,
		Title:     s.Title,
		Content:   s.Content,
		Language:  s.Language,
		Size:      s.Size,
		Views:     s.Views,
		ExpiresAt: s.ExpiresAt,
		CreatedAt: s.CreatedAt,
	}
}

func toSnippetWithAuthor(r *snippetdb.GetSnippetWithAuthorRow) *SnippetWithAuthor {
	return &SnippetWithAuthor{
		Snippet: Snippet{
			ID:        r.ID,
			UserID:    r.UserID,
			Title:     r.Title,
			Content:   r.Content,
			Language:  r.Language,
			Size:      r.Size,
			Views:     r.Views,
			ExpiresAt: r.ExpiresAt,
			CreatedAt: r.CreatedAt,
		},
		Username: r.Username,
	}
}

func toSnippetWithAuthorFromList(r *snippetdb.ListSnippetsRow) *SnippetWithAuthor {
	return &SnippetWithAuthor{
		Snippet: Snippet{
			ID:        r.ID,
			UserID:    r.UserID,
			Title:     r.Title,
			Content:   r.Content,
			Language:  r.Language,
			Size:      r.Size,
			Views:     r.Views,
			ExpiresAt: r.ExpiresAt,
			CreatedAt: r.CreatedAt,
		},
		Username: r.Username,
	}
}
