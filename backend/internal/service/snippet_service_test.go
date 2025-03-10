package service_test

import (
	"context"
	"errors"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/mock"

	ierrors "pastely/internal/errors"
	imock "pastely/internal/mock"
	"pastely/internal/service"
)

func TestGetSnippet(t *testing.T) {
	mockSnippetRepo := new(imock.SnippetRepoMock)
	snippetService := service.NewSnippetService(mockSnippetRepo)
	testSnippet := imock.CreateTestSnippet("test-id", "Test Title", "Test Content", 1)

	t.Run("Success", func(t *testing.T) {
		mockSnippetRepo.On("GetByID", mock.Anything, "test-id").Return(testSnippet, nil).Once()

		result, err := snippetService.GetSnippet(context.Background(), "test-id")

		assert.NoError(t, err)
		assert.Equal(t, testSnippet, result)

		mockSnippetRepo.AssertExpectations(t)
	})

	t.Run("Not Found", func(t *testing.T) {
		mockSnippetRepo.On("GetByID", mock.Anything, "non-existent").Return(nil, ierrors.ErrNotFound).Once()

		result, err := snippetService.GetSnippet(context.Background(), "non-existent")

		assert.Error(t, err)
		assert.True(t, errors.Is(err, ierrors.ErrNotFound))
		assert.Nil(t, result)

		mockSnippetRepo.AssertExpectations(t)
	})
}
