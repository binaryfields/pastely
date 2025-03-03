package service

import (
	"context"
	"fmt"
	"pastely/internal/errors"
	ierr "pastely/internal/errors"
	"pastely/internal/model"
	"pastely/internal/repository"
	"time"

	gonanoid "github.com/matoous/go-nanoid/v2"
)

const MaxSnippetsPerUser = 1000

type snippetService struct {
	repo repository.SnippetRepo
}

func (s *snippetService) GetSnippet(ctx context.Context, snippetID model.SnippetID) (*model.Snippet, error) {
	snippet, err := s.repo.GetByID(ctx, snippetID)
	if err != nil {
		return nil, fmt.Errorf("get snippet service: %w", err)
	}

	if time.Now().After(snippet.ExpiresAt) {
		err := s.repo.Delete(ctx, snippet.ID)
		if err != nil {
			return nil, fmt.Errorf("delete expired snippet %s: %w", snippet.ID, err)
		}
	}

	return snippet, nil
}

func (s *snippetService) CreateSnippet(ctx context.Context, snippet *model.Snippet) (*model.Snippet, error) {
	snippetID, err := gonanoid.New()
	if err != nil {
		return nil, fmt.Errorf("generate snippet ID: %w", err)
	}

	snippet.ID = model.SnippetID(snippetID)
	snippet.CreatedAt = time.Now()

	if err := s.validate(ctx, snippet, true); err != nil {
		return nil, fmt.Errorf("create snippet validation: %w", err)
	}

	if err := s.repo.Create(ctx, snippet); err != nil {
		return nil, fmt.Errorf("create snippet service: %w", err)
	}

	return snippet, nil
}

func (s *snippetService) DeleteSnippet(ctx context.Context, snippetID model.SnippetID) error {
	err := s.repo.Delete(ctx, snippetID)
	if err != nil {
		return fmt.Errorf("delete snippet service: %w", err)
	}
	return nil
}

func (s *snippetService) ListSnippets(ctx context.Context) ([]*model.Snippet, error) {
	snippets, err := s.repo.FindAll(ctx)
	if err != nil {
		return nil, fmt.Errorf("list snippets service: %w", err)
	}
	return snippets, nil
}

func (s *snippetService) validate(ctx context.Context, snippet *model.Snippet, isNew bool) error {
	if snippet == nil {
		return fmt.Errorf("snippet is nil: %w", ierr.ErrValidation)
	}

	if time.Now().After(snippet.ExpiresAt) {
		return fmt.Errorf("expiration time must be in the future: %w", ierr.ErrValidation)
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

func NewSnippetService(repo repository.SnippetRepo) SnippetService {
	return &snippetService{
		repo: repo,
	}
}
