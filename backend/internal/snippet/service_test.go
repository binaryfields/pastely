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
	"pastely/internal/platform/id"
	"pastely/internal/platform/session"
)

func createTestSnippet(snippetID string, title string, content string, userID int64) *database.Snippet {
	now := time.Now()
	return &database.Snippet{
		ID:        snippetID,
		Title:     title,
		Content:   content,
		UserID:    userID,
		ExpiresAt: now.Add(24 * time.Hour),
	}
}

func TestGetSnippet(t *testing.T) {
	mockRepo := new(SnippetRepositoryMock)
	mockClock := clock.NewMockClock(time.Now())
	mockIDGen := &id.MockGenerator{ID: "test-id", Err: nil}
	snippetService := NewService(mockRepo, mockClock, mockIDGen)
	testSnippet := createTestSnippet("test-id", "Test Title", "Test Content", 1)

	t.Run("success", func(t *testing.T) {
		mockRepo.On("GetSnippetByID", mock.Anything, "test-id").Return(testSnippet, nil).Once()

		result, err := snippetService.GetSnippet(context.Background(), "test-id")

		assert.NoError(t, err)
		assert.Equal(t, testSnippet, result)

		mockRepo.AssertExpectations(t)
	})

	t.Run("not found", func(t *testing.T) {
		mockRepo.On("GetSnippetByID", mock.Anything, "non-existent").Return(nil, sql.ErrNoRows).Once()

		result, err := snippetService.GetSnippet(context.Background(), "non-existent")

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

	t.Run("success", func(t *testing.T) {
		testSnippets := []*database.Snippet{
			createTestSnippet("test-id-1", "Test Title 1", "Test Content 1", 1),
			createTestSnippet("test-id-2", "Test Title 2", "Test Content 2", 2),
		}
		expectedParams := &database.ListSnippetsParams{
			Limit:  20,
			Offset: 0,
		}
		mockRepo.On("ListSnippets", mock.Anything, expectedParams).Return(testSnippets, nil).Once()
		mockRepo.On("CountSnippets", mock.Anything).Return(int64(2), nil).Once()

		result, err := snippetService.ListSnippets(context.Background(), 1, 20)

		assert.NoError(t, err)
		assert.NotNil(t, result)
		assert.Len(t, result.Items, 2)
		assert.Equal(t, testSnippets, result.Items)
		assert.Equal(t, 2, result.TotalCount)

		mockRepo.AssertExpectations(t)
	})

	t.Run("empty list", func(t *testing.T) {
		expectedParams := &database.ListSnippetsParams{
			Limit:  20,
			Offset: 0,
		}
		mockRepo.On("ListSnippets", mock.Anything, expectedParams).Return([]*database.Snippet{}, nil).Once()
		mockRepo.On("CountSnippets", mock.Anything).Return(int64(0), nil).Once()

		result, err := snippetService.ListSnippets(context.Background(), 1, 20)

		assert.NoError(t, err)
		assert.NotNil(t, result)
		assert.Empty(t, result.Items)
		assert.Equal(t, 0, result.TotalCount)

		mockRepo.AssertExpectations(t)
	})

	t.Run("error", func(t *testing.T) {
		expectedParams := &database.ListSnippetsParams{
			Limit:  20,
			Offset: 0,
		}
		mockRepo.On("ListSnippets", mock.Anything, expectedParams).Return(nil, errors.New("database error")).Once()

		result, err := snippetService.ListSnippets(context.Background(), 1, 20)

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
	ownerSession := &session.Session{UserID: 1, Email: "owner@test.com"}
	otherSession := &session.Session{UserID: 2, Email: "other@test.com"}

	t.Run("success", func(t *testing.T) {
		testSnippet := createTestSnippet("test-id", "Test Title", "Test Content", 1)
		mockRepo.On("GetSnippetByID", mock.Anything, "test-id").Return(testSnippet, nil).Once()
		mockRepo.On("DeleteSnippet", mock.Anything, "test-id").Return(int64(1), nil).Once()

		err := snippetService.DeleteSnippet(context.Background(), "test-id", ownerSession)

		assert.NoError(t, err)

		mockRepo.AssertExpectations(t)
	})

	t.Run("forbidden - not owner", func(t *testing.T) {
		testSnippet := createTestSnippet("test-id", "Test Title", "Test Content", 1)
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
