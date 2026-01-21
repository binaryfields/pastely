package snippet

import (
	"context"
	"database/sql"
	"errors"
	"testing"
	"time"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/mock"

	"pastely/internal/app"
	"pastely/internal/platform/clock"
	"pastely/internal/platform/database"
	"pastely/internal/platform/httpx"
	"pastely/internal/platform/id"
	"pastely/internal/platform/session"
)

func createTestSnippetRow(snippetID string, title string, content string, userID int64, username string) *database.GetSnippetWithAuthorRow {
	now := time.Now()
	return &database.GetSnippetWithAuthorRow{
		ID:        snippetID,
		UserID:    userID,
		Title:     title,
		Content:   content,
		Language:  "plaintext",
		ExpiresAt: now.Add(24 * time.Hour),
		Username:  username,
	}
}

func TestGetSnippet(t *testing.T) {
	mockRepo := new(SnippetRepositoryMock)
	mockClock := clock.NewMockClock(time.Now())
	mockIDGen := &id.MockGenerator{ID: "test-id", Err: nil}
	snippetService := NewService(mockRepo, mockClock, mockIDGen)
	testSnippet := createTestSnippetRow("test-id", "Test Title", "Test Content", 1, "testuser")

	t.Run("success", func(t *testing.T) {
		mockRepo.On("GetSnippetWithAuthor", mock.Anything, "test-id").Return(testSnippet, nil).Once()
		mockRepo.On("IncrementSnippetViews", mock.Anything, "test-id").Return(int64(1), nil).Once()
		mockRepo.On("CountSnippetLikes", mock.Anything, "test-id").Return(int64(0), nil).Once()

		result, err := snippetService.GetSnippet(context.Background(), "test-id", nil)

		assert.NoError(t, err)
		assert.Equal(t, testSnippet, result.Row)

		mockRepo.AssertExpectations(t)
	})

	t.Run("not found", func(t *testing.T) {
		mockRepo.On("GetSnippetWithAuthor", mock.Anything, "non-existent").Return(nil, sql.ErrNoRows).Once()

		result, err := snippetService.GetSnippet(context.Background(), "non-existent", nil)

		assert.Error(t, err)
		assert.True(t, errors.Is(err, app.ErrNotFound))
		assert.Nil(t, result)

		mockRepo.AssertExpectations(t)
	})
}

func TestListSnippets(t *testing.T) {
	mockRepo := new(SnippetRepositoryMock)
	mockClock := clock.NewMockClock(time.Now())
	mockIDGen := &id.MockGenerator{ID: "test-id", Err: nil}
	snippetService := NewService(mockRepo, mockClock, mockIDGen)

	defaultSort := httpx.SortParams{SortBy: "created_at", SortOrder: "desc"}

	t.Run("success", func(t *testing.T) {
		now := time.Now()
		testSnippets := []*database.ListSnippetsRow{
			{ID: "test-id-1", UserID: 1, Title: "Test Title 1", Content: "Test Content 1", Language: "go", ExpiresAt: now.Add(24 * time.Hour), Username: "user1"},
			{ID: "test-id-2", UserID: 2, Title: "Test Title 2", Content: "Test Content 2", Language: "python", ExpiresAt: now.Add(24 * time.Hour), Username: "user2"},
		}
		expectedParams := &database.ListSnippetsParams{
			Limit:     20,
			Offset:    0,
			Username:  "",
			SortBy:    "created_at",
			SortOrder: "desc",
		}
		mockRepo.On("ListSnippets", mock.Anything, expectedParams).Return(testSnippets, nil).Once()
		mockRepo.On("CountSnippets", mock.Anything, "").Return(int64(2), nil).Once()

		result, err := snippetService.ListSnippets(context.Background(), "", 1, 20, defaultSort)

		assert.NoError(t, err)
		assert.NotNil(t, result)
		assert.Len(t, result.Items, 2)
		assert.Equal(t, testSnippets, result.Items)
		assert.Equal(t, 2, result.TotalCount)

		mockRepo.AssertExpectations(t)
	})

	t.Run("empty list", func(t *testing.T) {
		expectedParams := &database.ListSnippetsParams{
			Limit:     20,
			Offset:    0,
			Username:  "",
			SortBy:    "created_at",
			SortOrder: "desc",
		}
		mockRepo.On("ListSnippets", mock.Anything, expectedParams).Return([]*database.ListSnippetsRow{}, nil).Once()
		mockRepo.On("CountSnippets", mock.Anything, "").Return(int64(0), nil).Once()

		result, err := snippetService.ListSnippets(context.Background(), "", 1, 20, defaultSort)

		assert.NoError(t, err)
		assert.NotNil(t, result)
		assert.Empty(t, result.Items)
		assert.Equal(t, 0, result.TotalCount)

		mockRepo.AssertExpectations(t)
	})

	t.Run("error", func(t *testing.T) {
		expectedParams := &database.ListSnippetsParams{
			Limit:     20,
			Offset:    0,
			Username:  "",
			SortBy:    "created_at",
			SortOrder: "desc",
		}
		mockRepo.On("ListSnippets", mock.Anything, expectedParams).Return(nil, errors.New("database error")).Once()

		result, err := snippetService.ListSnippets(context.Background(), "", 1, 20, defaultSort)

		assert.Error(t, err)
		assert.Nil(t, result)

		mockRepo.AssertExpectations(t)
	})
}

func TestDeleteSnippet(t *testing.T) {
	mockRepo := new(SnippetRepositoryMock)
	mockClock := clock.NewMockClock(time.Now())
	mockIDGen := &id.MockGenerator{ID: "test-id", Err: nil}
	snippetService := NewService(mockRepo, mockClock, mockIDGen)
	ownerSession := &session.Session{UserID: 1, Username: "owner"}
	otherSession := &session.Session{UserID: 2, Username: "other"}

	t.Run("success", func(t *testing.T) {
		now := time.Now()
		testSnippet := &database.Snippet{
			ID: "test-id", UserID: 1, Title: "Test Title", Content: "Test Content",
			Language: "plaintext", ExpiresAt: now.Add(24 * time.Hour),
		}
		mockRepo.On("GetSnippetByID", mock.Anything, "test-id").Return(testSnippet, nil).Once()
		mockRepo.On("DeleteSnippet", mock.Anything, "test-id").Return(int64(1), nil).Once()

		err := snippetService.DeleteSnippet(context.Background(), "test-id", ownerSession)

		assert.NoError(t, err)

		mockRepo.AssertExpectations(t)
	})

	t.Run("forbidden - not owner", func(t *testing.T) {
		now := time.Now()
		testSnippet := &database.Snippet{
			ID: "test-id", UserID: 1, Title: "Test Title", Content: "Test Content",
			Language: "plaintext", ExpiresAt: now.Add(24 * time.Hour),
		}
		mockRepo.On("GetSnippetByID", mock.Anything, "test-id").Return(testSnippet, nil).Once()

		err := snippetService.DeleteSnippet(context.Background(), "test-id", otherSession)

		assert.Error(t, err)
		assert.True(t, errors.Is(err, app.ErrForbidden))

		mockRepo.AssertExpectations(t)
	})

	t.Run("not found", func(t *testing.T) {
		mockRepo.On("GetSnippetByID", mock.Anything, "non-existent").Return(nil, sql.ErrNoRows).Once()

		err := snippetService.DeleteSnippet(context.Background(), "non-existent", ownerSession)

		assert.Error(t, err)
		assert.True(t, errors.Is(err, app.ErrNotFound))

		mockRepo.AssertExpectations(t)
	})

	t.Run("error", func(t *testing.T) {
		mockRepo.On("GetSnippetByID", mock.Anything, "test-id").Return(nil, errors.New("db error")).Once()

		err := snippetService.DeleteSnippet(context.Background(), "test-id", ownerSession)

		assert.Error(t, err)

		mockRepo.AssertExpectations(t)
	})

}
