package snippet

import (
	"context"
	"fmt"

	"pastely/internal/app"
	"pastely/internal/platform/clock"
	"pastely/internal/platform/database"
	"pastely/internal/platform/id"
	"pastely/internal/platform/session"
)

const MaxSnippetsPerUser = 1000

type Service struct {
	repo  Repository
	clock clock.Clock
	idGen id.Generator
}

func NewService(repo Repository, clock clock.Clock, idGen id.Generator) *Service {
	return &Service{
		repo:  repo,
		clock: clock,
		idGen: idGen,
	}
}

func (s *Service) CreateSnippet(ctx context.Context, data SnippetCreateInput, session *session.Session) (*database.Snippet, error) {
	snippetID, err := s.idGen.Generate()
	if err != nil {
		return nil, fmt.Errorf("generate snippet ID: %w", err)
	}

	expiresAt := s.clock.Now().AddDate(0, 0, data.ExpiresAt)

	if err := s.checkSnippetLimit(ctx, session.UserID); err != nil {
		return nil, err
	}

	created, err := s.repo.CreateSnippet(ctx, &database.CreateSnippetParams{
		ID:        snippetID,
		UserID:    session.UserID,
		Title:     data.Title,
		Content:   data.Content,
		ExpiresAt: expiresAt,
	})
	if err != nil {
		return nil, fmt.Errorf("create snippet: %w", err)
	}

	return created, nil
}

func (s *Service) DeleteSnippet(ctx context.Context, snippetID string, session *session.Session) error {
	snippet, err := s.repo.GetSnippetByID(ctx, snippetID)
	if err != nil {
		return fmt.Errorf("delete snippet: %w", app.MapNotFound(err))
	}

	if snippet.UserID != session.UserID {
		return fmt.Errorf("delete snippet: %w", app.ErrForbidden)
	}

	_, err = s.repo.DeleteSnippet(ctx, snippetID)
	if err != nil {
		return fmt.Errorf("delete snippet: %w", err)
	}

	return nil
}

func (s *Service) GetSnippet(ctx context.Context, snippetID string) (*database.Snippet, error) {
	snippet, err := s.repo.GetSnippetByID(ctx, snippetID)
	if err != nil {
		return nil, fmt.Errorf("get snippet: %w", app.MapNotFound(err))
	}

	if s.clock.Now().After(snippet.ExpiresAt) {
		return nil, fmt.Errorf("snippet %s has expired: %w", snippetID, app.ErrNotFound)
	}

	return snippet, nil
}

func (s *Service) ListSnippets(ctx context.Context, page, pageSize int) (*app.Page[*database.Snippet], error) {
	offset := (page - 1) * pageSize
	snippets, err := s.repo.ListSnippets(ctx, &database.ListSnippetsParams{
		Limit:  int32(pageSize),
		Offset: int32(offset),
	})
	if err != nil {
		return nil, fmt.Errorf("list snippets: %w", err)
	}

	totalCount, err := s.repo.CountSnippets(ctx)
	if err != nil {
		return nil, fmt.Errorf("count snippets: %w", err)
	}

	return &app.Page[*database.Snippet]{
		Items:      snippets,
		TotalCount: int(totalCount),
		Page:       page,
		PageSize:   pageSize,
	}, nil
}

func (s *Service) CleanupExpired(ctx context.Context) (int, error) {
	count, err := s.repo.DeleteExpiredSnippets(ctx)
	if err != nil {
		return 0, fmt.Errorf("cleanup expired snippets: %w", err)
	}
	return int(count), nil
}

func (s *Service) checkSnippetLimit(ctx context.Context, userID int64) error {
	count, err := s.repo.CountSnippetsByUser(ctx, userID)
	if err != nil {
		return fmt.Errorf("check user snippet count: %w", err)
	}

	if count >= MaxSnippetsPerUser {
		return fmt.Errorf("user %d has reached the maximum snippet limit (%d): %w",
			userID, MaxSnippetsPerUser, app.ErrResourceLimitExceeded)
	}

	return nil
}
