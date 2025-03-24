package service_test

import (
	"context"
	"errors"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/mock"

	ierrors "pastely/internal/errors"
	"pastely/internal/repository"
	"pastely/internal/service"
	"pastely/internal/testutils"
)

func TestGetSnippet(t *testing.T) {
	mockSnippetRepo := new(repository.SnippetRepoMock)
	snippetService := service.NewSnippetService(mockSnippetRepo)
	testSnippet := testutils.CreateTestSnippet("test-id", "Test Title", "Test Content", 1)

	t.Run("success", func(t *testing.T) {
		mockSnippetRepo.On("GetByID", mock.Anything, "test-id").Return(testSnippet, nil).Once()

		result, err := snippetService.GetSnippet(context.Background(), "test-id")

		assert.NoError(t, err)
		assert.Equal(t, testSnippet, result)

		mockSnippetRepo.AssertExpectations(t)
	})

	t.Run("not found", func(t *testing.T) {
		mockSnippetRepo.On("GetByID", mock.Anything, "non-existent").Return(nil, ierrors.ErrNotFound).Once()

		result, err := snippetService.GetSnippet(context.Background(), "non-existent")

		assert.Error(t, err)
		assert.True(t, errors.Is(err, ierrors.ErrNotFound))
		assert.Nil(t, result)

		mockSnippetRepo.AssertExpectations(t)
	})
}
