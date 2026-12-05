package snippet

import (
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/mock"

	"pastely/internal/platform/clock/clocktest"
	"pastely/internal/platform/id/idtest"
)

func TestGetLikeStateRoute(t *testing.T) {
	mockRepo := new(SnippetRepositoryMock)
	mux := http.NewServeMux()
	RegisterRoutes(mux, NewHandler(NewService(mockRepo, clocktest.NewMock(time.Now()), &idtest.Mock{ID: "x"})))

	t.Run("returns liked and likes", func(t *testing.T) {
		mockRepo.On("ByID", mock.Anything, "abc").Return(&Snippet{ID: "abc", ExpiresAt: time.Now().Add(time.Hour)}, nil).Once()
		mockRepo.On("CountLikes", mock.Anything, "abc").Return(int64(3), nil).Once()

		rec := httptest.NewRecorder()
		mux.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/v1/snippets/abc/like", nil))

		assert.Equal(t, http.StatusOK, rec.Code)
		assert.JSONEq(t, `{"liked": false, "likes": 3}`, rec.Body.String())
	})

	t.Run("returns 404 for missing snippets", func(t *testing.T) {
		mockRepo.On("ByID", mock.Anything, "gone").Return(nil, ErrNotFound).Once()

		rec := httptest.NewRecorder()
		mux.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/v1/snippets/gone/like", nil))

		assert.Equal(t, http.StatusNotFound, rec.Code)
	})

	t.Run("keeps POST as the toggle", func(t *testing.T) {
		rec := httptest.NewRecorder()
		mux.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/v1/snippets/abc/like", nil))

		assert.Equal(t, http.StatusUnauthorized, rec.Code, "toggling still requires a signed-in caller")
	})
}
