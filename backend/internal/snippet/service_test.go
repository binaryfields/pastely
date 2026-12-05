package snippet

import (
	"context"
	"errors"
	"testing"
	"time"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/mock"

	"pastely/internal/platform/authctx"
	"pastely/internal/platform/clock/clocktest"
	"pastely/internal/platform/id/idtest"
	"pastely/internal/platform/page"
)

func testSnippetWithAuthor(id, title, content string, userID int64, username string) *SnippetWithAuthor {
	return &SnippetWithAuthor{
		Snippet: Snippet{
			ID:        id,
			UserID:    userID,
			Title:     title,
			Content:   content,
			Language:  "plaintext",
			ExpiresAt: time.Now().Add(24 * time.Hour),
		},
		Username: username,
	}
}

func TestGetSnippet(t *testing.T) {
	mockRepo := new(SnippetRepositoryMock)
	mockClock := clocktest.NewMock(time.Now())
	mockIDGen := &idtest.Mock{ID: "test-id"}
	snippetService := NewService(mockRepo, mockClock, mockIDGen)
	testSnippet := testSnippetWithAuthor("test-id", "Test Title", "Test Content", 1, "testuser")

	t.Run("success", func(t *testing.T) {
		mockRepo.On("ByIDWithAuthor", mock.Anything, "test-id").Return(testSnippet, nil).Once()
		mockRepo.On("IncrementViews", mock.Anything, "test-id").Return(nil).Once()
		mockRepo.On("CountLikes", mock.Anything, "test-id").Return(int64(0), nil).Once()

		result, err := snippetService.GetSnippet(context.Background(), "test-id")

		assert.NoError(t, err)
		assert.Equal(t, testSnippet, result.View)

		mockRepo.AssertExpectations(t)
	})

	t.Run("not found", func(t *testing.T) {
		mockRepo.On("ByIDWithAuthor", mock.Anything, "non-existent").Return(nil, ErrNotFound).Once()

		result, err := snippetService.GetSnippet(context.Background(), "non-existent")

		assert.Error(t, err)
		assert.True(t, errors.Is(err, ErrNotFound))
		assert.Nil(t, result)

		mockRepo.AssertExpectations(t)
	})
}

func TestListSnippets(t *testing.T) {
	mockRepo := new(SnippetRepositoryMock)
	mockClock := clocktest.NewMock(time.Now())
	mockIDGen := &idtest.Mock{ID: "test-id"}
	snippetService := NewService(mockRepo, mockClock, mockIDGen)

	defaultSort := page.Sort{Field: "created_at", Desc: true}
	expectedParams := ListParams{Username: "", Limit: 20, Offset: 0, SortBy: "created_at", SortOrder: "desc"}

	t.Run("success", func(t *testing.T) {
		testSnippets := []*SnippetWithAuthor{
			testSnippetWithAuthor("test-id-1", "Test Title 1", "Test Content 1", 1, "user1"),
			testSnippetWithAuthor("test-id-2", "Test Title 2", "Test Content 2", 2, "user2"),
		}
		mockRepo.On("List", mock.Anything, expectedParams).Return(testSnippets, nil).Once()
		mockRepo.On("Count", mock.Anything, "").Return(int64(2), nil).Once()

		result, err := snippetService.ListSnippets(context.Background(), "", page.Params{Page: 1, PageSize: 20}, defaultSort)

		assert.NoError(t, err)
		assert.NotNil(t, result)
		assert.Len(t, result.Items, 2)
		assert.Equal(t, testSnippets, result.Items)
		assert.Equal(t, int64(2), result.Total)

		mockRepo.AssertExpectations(t)
	})

	t.Run("empty list", func(t *testing.T) {
		mockRepo.On("List", mock.Anything, expectedParams).Return([]*SnippetWithAuthor{}, nil).Once()
		mockRepo.On("Count", mock.Anything, "").Return(int64(0), nil).Once()

		result, err := snippetService.ListSnippets(context.Background(), "", page.Params{Page: 1, PageSize: 20}, defaultSort)

		assert.NoError(t, err)
		assert.NotNil(t, result)
		assert.Empty(t, result.Items)
		assert.Equal(t, int64(0), result.Total)

		mockRepo.AssertExpectations(t)
	})

	t.Run("error", func(t *testing.T) {
		mockRepo.On("List", mock.Anything, expectedParams).Return(nil, errors.New("database error")).Once()

		result, err := snippetService.ListSnippets(context.Background(), "", page.Params{Page: 1, PageSize: 20}, defaultSort)

		assert.Error(t, err)
		assert.Nil(t, result)

		mockRepo.AssertExpectations(t)
	})
}

func TestDeleteSnippet(t *testing.T) {
	mockRepo := new(SnippetRepositoryMock)
	mockClock := clocktest.NewMock(time.Now())
	mockIDGen := &idtest.Mock{ID: "test-id"}
	snippetService := NewService(mockRepo, mockClock, mockIDGen)
	ownerCtx := authctx.WithPrincipal(context.Background(), authctx.Principal{UserID: 1, Role: authctx.RoleUser})
	otherCtx := authctx.WithPrincipal(context.Background(), authctx.Principal{UserID: 2, Role: authctx.RoleUser})

	ownedSnippet := &Snippet{ID: "test-id", UserID: 1, Title: "Test Title", Content: "Test Content", Language: "plaintext", ExpiresAt: time.Now().Add(24 * time.Hour)}

	t.Run("success", func(t *testing.T) {
		mockRepo.On("ByID", mock.Anything, "test-id").Return(ownedSnippet, nil).Once()
		mockRepo.On("Delete", mock.Anything, "test-id").Return(nil).Once()

		err := snippetService.DeleteSnippet(ownerCtx, "test-id")

		assert.NoError(t, err)

		mockRepo.AssertExpectations(t)
	})

	t.Run("forbidden - not owner", func(t *testing.T) {
		mockRepo.On("ByID", mock.Anything, "test-id").Return(ownedSnippet, nil).Once()

		err := snippetService.DeleteSnippet(otherCtx, "test-id")

		assert.Error(t, err)
		assert.True(t, errors.Is(err, ErrForbidden))

		mockRepo.AssertExpectations(t)
	})

	t.Run("not found", func(t *testing.T) {
		mockRepo.On("ByID", mock.Anything, "non-existent").Return(nil, ErrNotFound).Once()

		err := snippetService.DeleteSnippet(ownerCtx, "non-existent")

		assert.Error(t, err)
		assert.True(t, errors.Is(err, ErrNotFound))

		mockRepo.AssertExpectations(t)
	})

	t.Run("error", func(t *testing.T) {
		mockRepo.On("ByID", mock.Anything, "test-id").Return(nil, errors.New("db error")).Once()

		err := snippetService.DeleteSnippet(ownerCtx, "test-id")

		assert.Error(t, err)

		mockRepo.AssertExpectations(t)
	})

	t.Run("anonymous - unauthenticated", func(t *testing.T) {
		err := snippetService.DeleteSnippet(context.Background(), "test-id")

		assert.Error(t, err)
		assert.True(t, errors.Is(err, authctx.ErrUnauthenticated))

		mockRepo.AssertExpectations(t)
	})
}

func TestGetSnippetWithoutView(t *testing.T) {
	mockRepo := new(SnippetRepositoryMock)
	snippetService := NewService(mockRepo, clocktest.NewMock(time.Now()), &idtest.Mock{ID: "test-id"})
	testSnippet := testSnippetWithAuthor("test-id", "Test Title", "Test Content", 1, "testuser")

	mockRepo.On("ByIDWithAuthor", mock.Anything, "test-id").Return(testSnippet, nil).Once()
	mockRepo.On("CountLikes", mock.Anything, "test-id").Return(int64(2), nil).Once()

	result, err := snippetService.GetSnippetWithoutView(context.Background(), "test-id")

	assert.NoError(t, err)
	assert.Equal(t, int64(2), result.Likes)
	mockRepo.AssertNotCalled(t, "IncrementViews", mock.Anything, mock.Anything)
	mockRepo.AssertExpectations(t)
}

func TestGetLikeState(t *testing.T) {
	newService := func() (*Service, *SnippetRepositoryMock) {
		mockRepo := new(SnippetRepositoryMock)
		return NewService(mockRepo, clocktest.NewMock(time.Now()), &idtest.Mock{ID: "test-id"}), mockRepo
	}
	stored := &Snippet{ID: "test-id", UserID: 2, ExpiresAt: time.Now().Add(time.Hour)}

	t.Run("anonymous callers get the count, not liked, and no view is counted", func(t *testing.T) {
		svc, mockRepo := newService()
		mockRepo.On("ByID", mock.Anything, "test-id").Return(stored, nil).Once()
		mockRepo.On("CountLikes", mock.Anything, "test-id").Return(int64(5), nil).Once()

		state, err := svc.GetLikeState(context.Background(), "test-id")

		assert.NoError(t, err)
		assert.Equal(t, &LikeState{Liked: false, Likes: 5}, state)
		mockRepo.AssertNotCalled(t, "HasLiked", mock.Anything, mock.Anything, mock.Anything)
		mockRepo.AssertNotCalled(t, "IncrementViews", mock.Anything, mock.Anything)
		mockRepo.AssertExpectations(t)
	})

	t.Run("signed-in callers get their own like", func(t *testing.T) {
		svc, mockRepo := newService()
		ctx := authctx.WithPrincipal(context.Background(), authctx.Principal{UserID: 7, Role: authctx.RoleUser})
		mockRepo.On("ByID", mock.Anything, "test-id").Return(stored, nil).Once()
		mockRepo.On("CountLikes", mock.Anything, "test-id").Return(int64(5), nil).Once()
		mockRepo.On("HasLiked", mock.Anything, "test-id", int64(7)).Return(true, nil).Once()

		state, err := svc.GetLikeState(ctx, "test-id")

		assert.NoError(t, err)
		assert.Equal(t, &LikeState{Liked: true, Likes: 5}, state)
		mockRepo.AssertExpectations(t)
	})

	t.Run("missing or expired snippets are not found", func(t *testing.T) {
		svc, mockRepo := newService()
		mockRepo.On("ByID", mock.Anything, "gone").Return(nil, ErrNotFound).Once()

		state, err := svc.GetLikeState(context.Background(), "gone")

		assert.Nil(t, state)
		assert.True(t, errors.Is(err, ErrNotFound))
	})
}
