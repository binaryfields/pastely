package httpx

import (
	"errors"
	"log/slog"
	"net/http"

	"pastely/internal/app"
)

func HandleError(w http.ResponseWriter, r *http.Request, err error) {
	switch {
	case errors.Is(err, app.ErrNotFound):
		slog.DebugContext(r.Context(), "not found", "err", err)
		Error(r.Context(), w, http.StatusNotFound, "not_found", "resource not found")
	case errors.Is(err, app.ErrUnauthorized):
		slog.DebugContext(r.Context(), "unauthorized", "err", err)
		Error(r.Context(), w, http.StatusUnauthorized, "unauthorized", "unauthorized")
	case errors.Is(err, app.ErrForbidden):
		slog.DebugContext(r.Context(), "forbidden", "err", err)
		Error(r.Context(), w, http.StatusForbidden, "forbidden", "forbidden")
	case errors.Is(err, app.ErrValidation), errors.Is(err, app.ErrInvalidInput):
		slog.DebugContext(r.Context(), "validation error", "err", err)
		Error(r.Context(), w, http.StatusUnprocessableEntity, "validation_error", "validation failed")
	case errors.Is(err, app.ErrDuplicateEmail):
		slog.DebugContext(r.Context(), "duplicate email", "err", err)
		Error(r.Context(), w, http.StatusConflict, "conflict", "email already exists")
	case errors.Is(err, app.ErrResourceLimitExceeded):
		slog.DebugContext(r.Context(), "resource limit exceeded", "err", err)
		Error(r.Context(), w, http.StatusTooManyRequests, "limit_exceeded", "resource limit exceeded")
	default:
		slog.ErrorContext(r.Context(), "unhandled error", "err", err)
		Error(r.Context(), w, http.StatusInternalServerError, "internal_error", "internal server error")
	}
}
