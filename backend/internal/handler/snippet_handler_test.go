package handler_test

import (
	"bytes"
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"pastely/internal/db"
	"pastely/internal/handler"
	"pastely/internal/handler/dto"
	"testing"

	imock "pastely/internal/mock"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/mock"
)

func TestGetSnippet(t *testing.T) {
	mockSnippetService := new(imock.SnippetServiceMock)
	snippetHandler := handler.NewSnippetHandler(mockSnippetService)
	testSnippet := imock.CreateTestSnippet("test-id", "Test Title", "Test Content", 1)

	mockSnippetService.On("GetSnippet", mock.Anything, "test-id").Return(testSnippet, nil)

	req := httptest.NewRequest(http.MethodGet, "/snippets/test-id", nil)
	req.SetPathValue("id", "test-id")
	req = req.WithContext(context.Background())
	w := httptest.NewRecorder()

	snippetHandler.GetSnippet(w, req)

	assert.Equal(t, http.StatusOK, w.Code)

	var response dto.SnippetResponse
	err := json.NewDecoder(w.Body).Decode(&response)
	assert.NoError(t, err)
	assert.Equal(t, testSnippet.ID, response.ID)
	assert.Equal(t, testSnippet.Title, response.Title)
	assert.Equal(t, testSnippet.Content, response.Content)

	mockSnippetService.AssertExpectations(t)
}

func TestCreateSnippet(t *testing.T) {
	tests := []struct {
		name           string
		request        dto.SnippetCreateRequest
		expectedStatus int
		setupMock      func(*imock.SnippetServiceMock)
	}{
		{
			name: "Success",
			request: dto.SnippetCreateRequest{
				Title:     "test snippet",
				Content:   "test content",
				ExpiresAt: 1,
			},
			expectedStatus: http.StatusCreated,
			setupMock: func(m *imock.SnippetServiceMock) {
				m.On("CreateSnippet", mock.Anything, mock.AnythingOfType("*db.Snippet")).Return(
					&db.Snippet{ID: "new-id", Title: "test snippet"}, nil)
			},
		},
		{
			name: "Invalid Expiration",
			request: dto.SnippetCreateRequest{
				Title:     "test snippet",
				Content:   "test content",
				ExpiresAt: 0,
			},
			expectedStatus: http.StatusBadRequest,
			setupMock: func(m *imock.SnippetServiceMock) {
			},
		},
	}
	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			mockSnippetService := new(imock.SnippetServiceMock)
			tc.setupMock(mockSnippetService)
			snippetHandler := handler.NewSnippetHandler(mockSnippetService)

			body, _ := json.Marshal(tc.request)
			req := httptest.NewRequest(http.MethodPost, "/snippets/create", bytes.NewBuffer(body))
			req.Header.Set("Content-Type", "application/json")
			req = req.WithContext(context.Background())
			w := httptest.NewRecorder()

			snippetHandler.CreateSnippet(w, req)

			assert.Equal(t, w.Code, tc.expectedStatus)

			mockSnippetService.AssertExpectations(t)
		})
	}
}
