package service

import (
	"context"
	"fmt"
	"pastely/internal/auth"
	"pastely/internal/db"
	"pastely/internal/errors"
	"pastely/internal/repository"
	"time"

	ierrors "pastely/internal/errors"

	gonanoid "github.com/matoous/go-nanoid/v2"
)

const MaxSnippetsPerUser = 1000

type SnippetService struct {
	repo          repository.SnippetRepo
}

func NewSnippetService(repo repository.SnippetRepo) *SnippetService {
	return &SnippetService{
		repo:          repo,
	}
}

func (s *SnippetService) CreateSnippet(ctx context.Context, snippet *db.Snippet) (*db.Snippet, error) {
	session, ok := auth.GetSession(ctx)
	if !ok {
		return nil, fmt.Errorf("get session: %w", ierrors.ErrUnauthorized)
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

func (s *SnippetService) DeleteSnippet(ctx context.Context, snippet *db.Snippet) error {

	err := s.repo.Delete(ctx, snippet.ID)
	if err != nil {
		return fmt.Errorf("delete snippet: %w", err)
	}
	return nil
}

func (s *SnippetService) GetSnippet(ctx context.Context, snippetID string) (*db.Snippet, error) {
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

func (s *SnippetService) ListSnippets(ctx context.Context) ([]*db.Snippet, error) {
	snippets, err := s.repo.FindAll(ctx)
	if err != nil {
		return nil, fmt.Errorf("list snippets: %w", err)
	}
	return snippets, nil
}

func (s *SnippetService) validate(ctx context.Context, snippet *db.Snippet, isNew bool) error {
	if snippet == nil {
		return fmt.Errorf("snippet is nil: %w", ierrors.ErrValidation)
	}

	if time.Now().After(snippet.ExpiresAt) {
		return fmt.Errorf("expiration time must be in the future: %w", ierrors.ErrValidation)
	}

	if isNew {
		count, err := s.repo.CountByUser(ctx, snippet.UserID)
		if err != nil {
			return fmt.Errorf("check user snippet count: %w", err)
		}
		if count >= MaxSnippetsPerUser {
			return fmt.Errorf("user %d has reached the maximum snippet limit: %w", snippet.UserID, errors.ErrResourceLimitExceeded)
		}
	}

	return nil
}
