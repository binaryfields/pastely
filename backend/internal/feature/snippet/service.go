package snippet

import (
	"context"
	"fmt"
	"time"

	"pastely/internal/domain"
	"pastely/internal/feature/auth"
	"pastely/internal/platform/database/sqlc"

	gonanoid "github.com/matoous/go-nanoid/v2"
)

const MaxSnippetsPerUser = 1000

type Service struct {
	repo Repository
}

func NewService(repo Repository) *Service {
	return &Service{
		repo: repo,
	}
}

func (s *Service) CreateSnippet(ctx context.Context, snippet *sqlc.Snippet) (*sqlc.Snippet, error) {
	session, ok := auth.GetSession(ctx)
	if !ok {
		return nil, fmt.Errorf("get session: %w", domain.ErrUnauthorized)
	}

	snippetID, err := gonanoid.New()
	if err != nil {
		return nil, fmt.Errorf("generate snippet ID: %w", err)
	}

	snippet.ID = snippetID
	snippet.UserID = session.UserID
	snippet.CreatedAt = time.Now()

	if err := s.validate(ctx, snippet, true); err != nil {
		return nil, fmt.Errorf("create snippet validation: %w", err)
	}

	if err := s.repo.Create(ctx, snippet); err != nil {
		return nil, fmt.Errorf("create snippet: %w", err)
	}

	return snippet, nil
}

func (s *Service) DeleteSnippet(ctx context.Context, snippet *sqlc.Snippet) error {
	err := s.repo.Delete(ctx, snippet.ID)
	if err != nil {
		return fmt.Errorf("delete snippet: %w", err)
	}
	return nil
}

func (s *Service) GetSnippet(ctx context.Context, snippetID string) (*sqlc.Snippet, error) {
	snippet, err := s.repo.GetByID(ctx, snippetID)
	if err != nil {
		return nil, fmt.Errorf("get snippet: %w", err)
	}

	if time.Now().After(snippet.ExpiresAt) {
		err := s.repo.Delete(ctx, snippet.ID)
		if err != nil {
			return nil, fmt.Errorf("delete expired snippet %s: %w", snippet.ID, err)
		}
	}

	return snippet, nil
}

func (s *Service) ListSnippets(ctx context.Context) ([]*sqlc.Snippet, error) {
	snippets, err := s.repo.FindAll(ctx)
	if err != nil {
		return nil, fmt.Errorf("list snippets: %w", err)
	}
	return snippets, nil
}

func (s *Service) validate(ctx context.Context, snippet *sqlc.Snippet, isNew bool) error {
	if snippet == nil {
		return fmt.Errorf("snippet is nil: %w", domain.ErrValidation)
	}

	if time.Now().After(snippet.ExpiresAt) {
		return fmt.Errorf("expiration time must be in the future: %w", domain.ErrValidation)
	}

	if isNew {
		count, err := s.repo.CountByUser(ctx, snippet.UserID)
		if err != nil {
			return fmt.Errorf("check user snippet count: %w", err)
		}
		if count >= MaxSnippetsPerUser {
			return fmt.Errorf("user %d has reached the maximum snippet limit: %w", snippet.UserID, domain.ErrResourceLimitExceeded)
		}
	}

	return nil
}
