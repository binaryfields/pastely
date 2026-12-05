package snippet

import (
	"context"
	"fmt"

	"pastely/internal/platform/authctx"
	"pastely/internal/platform/clock"
	"pastely/internal/platform/id"
	"pastely/internal/platform/page"
)

const (
	MaxSnippetsPerUser = 1000

	defaultPageSize = 20
	maxPageSize     = 100
)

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

func (s *Service) CreateSnippet(ctx context.Context, data CreateSnippetInput) (*SnippetDetail, error) {
	p, err := authctx.Require(ctx)
	if err != nil {
		return nil, err
	}

	if err := s.checkSnippetLimit(ctx, p.UserID); err != nil {
		return nil, err
	}

	snippetID, err := s.idGen.Generate()
	if err != nil {
		return nil, fmt.Errorf("generate snippet ID: %w", err)
	}

	_, err = s.repo.Create(ctx, &Snippet{
		ID:        snippetID,
		UserID:    p.UserID,
		Title:     data.Title,
		Content:   data.Content,
		Language:  data.Language,
		Size:      int32(len(data.Content)),
		ExpiresAt: s.clock.Now().AddDate(0, 0, data.ExpiresAt),
	})
	if err != nil {
		return nil, err
	}

	view, err := s.repo.ByIDWithAuthor(ctx, snippetID)
	if err != nil {
		return nil, err
	}
	return &SnippetDetail{View: view}, nil
}

func (s *Service) DeleteSnippet(ctx context.Context, snippetID string) error {
	p, err := authctx.Require(ctx)
	if err != nil {
		return err
	}

	snippet, err := s.repo.ByID(ctx, snippetID)
	if err != nil {
		return err
	}

	if snippet.UserID != p.UserID {
		return ErrForbidden
	}

	return s.repo.Delete(ctx, snippetID)
}

func (s *Service) ToggleLike(ctx context.Context, snippetID string) (bool, error) {
	p, err := authctx.Require(ctx)
	if err != nil {
		return false, err
	}

	snippet, err := s.repo.ByID(ctx, snippetID)
	if err != nil {
		return false, err
	}

	if s.clock.Now().After(snippet.ExpiresAt) {
		return false, ErrNotFound
	}

	liked, err := s.repo.HasLiked(ctx, snippetID, p.UserID)
	if err != nil {
		return false, fmt.Errorf("check like status: %w", err)
	}

	if liked {
		return false, s.repo.Unlike(ctx, snippetID, p.UserID)
	}
	return true, s.repo.Like(ctx, snippetID, p.UserID)
}

func (s *Service) CleanupExpired(ctx context.Context) (int, error) {
	count, err := s.repo.DeleteExpired(ctx)
	if err != nil {
		return 0, fmt.Errorf("cleanup expired snippets: %w", err)
	}
	return int(count), nil
}

// GetLikeState returns the like count and whether the caller likes the snippet, without counting
// a view. Anonymous callers get Liked false.
func (s *Service) GetLikeState(ctx context.Context, snippetID string) (*LikeState, error) {
	if _, err := s.repo.ByID(ctx, snippetID); err != nil {
		return nil, err
	}

	likes, err := s.repo.CountLikes(ctx, snippetID)
	if err != nil {
		return nil, fmt.Errorf("count likes: %w", err)
	}

	var liked bool
	if p, ok := authctx.FromContext(ctx); ok {
		liked, err = s.repo.HasLiked(ctx, snippetID, p.UserID)
		if err != nil {
			return nil, fmt.Errorf("check like status: %w", err)
		}
	}

	return &LikeState{Liked: liked, Likes: likes}, nil
}

// GetSnippet returns a snippet and counts a view.
func (s *Service) GetSnippet(ctx context.Context, snippetID string) (*SnippetDetail, error) {
	return s.getSnippet(ctx, snippetID, true)
}

// GetSnippetWithoutView returns a snippet without counting a view, for link-preview crawlers and
// HEAD requests.
func (s *Service) GetSnippetWithoutView(ctx context.Context, snippetID string) (*SnippetDetail, error) {
	return s.getSnippet(ctx, snippetID, false)
}

func (s *Service) ListSnippets(ctx context.Context, username string, params page.Params, sort page.Sort) (*page.Page[*SnippetWithAuthor], error) {
	params = params.Normalize(defaultPageSize, maxPageSize)
	sort = sort.Normalize(snippetSortFields, "created_at")

	items, err := s.repo.List(ctx, ListParams{
		Username:  username,
		Limit:     params.Limit(),
		Offset:    params.Offset(),
		SortBy:    sort.Field,
		SortOrder: sort.Order(),
	})
	if err != nil {
		return nil, err
	}

	total, err := s.repo.Count(ctx, username)
	if err != nil {
		return nil, err
	}

	return &page.Page[*SnippetWithAuthor]{
		Items:  items,
		Total:  total,
		Params: params,
	}, nil
}

func (s *Service) checkSnippetLimit(ctx context.Context, userID int64) error {
	count, err := s.repo.CountByUser(ctx, userID)
	if err != nil {
		return fmt.Errorf("check user snippet count: %w", err)
	}

	if count >= MaxSnippetsPerUser {
		return ErrLimitExceeded
	}

	return nil
}

func (s *Service) getSnippet(ctx context.Context, snippetID string, countView bool) (*SnippetDetail, error) {
	view, err := s.repo.ByIDWithAuthor(ctx, snippetID)
	if err != nil {
		return nil, err
	}

	if s.clock.Now().After(view.ExpiresAt) {
		return nil, ErrNotFound
	}

	if countView {
		s.repo.IncrementViews(ctx, snippetID)
	}

	likeCount, _ := s.repo.CountLikes(ctx, snippetID)

	var liked bool
	if p, ok := authctx.FromContext(ctx); ok {
		liked, _ = s.repo.HasLiked(ctx, snippetID, p.UserID)
	}

	return &SnippetDetail{View: view, Likes: likeCount, Liked: liked}, nil
}
