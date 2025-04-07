package snippet_test

import (
	"context"
	"errors"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/mock"

	"pastely/internal/domain"
	"pastely/internal/feature/snippet"
	"pastely/internal/platform/database/sqlc"
	"time"
)

func createTestSnippet(id string, title string, content string, userID int64) *sqlc.Snippet {
	now := time.Now()
	return &sqlc.Snippet{
		ID:        id,
		Title:     title,
		Content:   content,
		UserID:    userID,
		CreatedAt: now,
		ExpiresAt: now.Add(24 * time.Hour),
	}
}

func TestGetSnippet(t *testing.T) {
	mockRepo := new(snippet.RepositoryMock)
	snippetService := snippet.NewService(mockRepo)
	testSnippet := createTestSnippet("test-id", "Test Title", "Test Content", 1)

	t.Run("success", func(t *testing.T) {
		mockRepo.On("GetByID", mock.Anything, "test-id").Return(testSnippet, nil).Once()

		result, err := snippetService.GetSnippet(context.Background(), "test-id")

		assert.NoError(t, err)
		assert.Equal(t, testSnippet, result)

		mockRepo.AssertExpectations(t)
	})

	t.Run("not found", func(t *testing.T) {
		mockRepo.On("GetByID", mock.Anything, "non-existent").Return(nil, domain.ErrNotFound).Once()

		result, err := snippetService.GetSnippet(context.Background(), "non-existent")

		assert.Error(t, err)
		assert.True(t, errors.Is(err, domain.ErrNotFound))
		assert.Nil(t, result)

		mockRepo.AssertExpectations(t)
	})
}

func TestListSnippets(t *testing.T) {
	mockRepo := new(snippet.RepositoryMock)
	snippetService := snippet.NewService(mockRepo)

	t.Run("success", func(t *testing.T) {
		testSnippets := []*sqlc.Snippet{
			createTestSnippet("test-id-1", "Test Title 1", "Test Content 1", 1),
			createTestSnippet("test-id-2", "Test Title 2", "Test Content 2", 2),
		}
		mockRepo.On("FindAll", mock.Anything).Return(testSnippets, nil).Once()

		result, err := snippetService.ListSnippets(context.Background())

		assert.NoError(t, err)
		assert.Len(t, result, 2)
		assert.Equal(t, testSnippets, result)

		mockRepo.AssertExpectations(t)
	})

	t.Run("empty list", func(t *testing.T) {
		mockRepo.On("FindAll", mock.Anything).Return([]*sqlc.Snippet{}, nil).Once()

		result, err := snippetService.ListSnippets(context.Background())

		assert.NoError(t, err)
		assert.Empty(t, result)

		mockRepo.AssertExpectations(t)
	})

	t.Run("error", func(t *testing.T) {
		mockRepo.On("FindAll", mock.Anything).Return(nil, errors.New("database error")).Once()

		result, err := snippetService.ListSnippets(context.Background())

		assert.Error(t, err)
		assert.Nil(t, result)

		mockRepo.AssertExpectations(t)
	})
}

func TestDeleteSnippet(t *testing.T) {
	mockRepo := new(snippet.RepositoryMock)
	snippetService := snippet.NewService(mockRepo)

	t.Run("success", func(t *testing.T) {
		testSnippet := createTestSnippet("test-id", "Test Title", "Test Content", 1)
		mockRepo.On("Delete", mock.Anything, "test-id").Return(nil).Once()

		err := snippetService.DeleteSnippet(context.Background(), testSnippet)

		assert.NoError(t, err)

		mockRepo.AssertExpectations(t)
	})

	t.Run("error", func(t *testing.T) {
		testSnippet := createTestSnippet("test-id", "Test Title", "Test Content", 1)
		mockRepo.On("Delete", mock.Anything, "test-id").Return(errors.New("delete error")).Once()

		err := snippetService.DeleteSnippet(context.Background(), testSnippet)

		assert.Error(t, err)

		mockRepo.AssertExpectations(t)
	})
}
