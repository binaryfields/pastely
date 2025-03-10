package server

import (
	"context"
	"errors"
	"log/slog"
	"strconv"

	"encoding/json"
	"net/http"

	ierrors "pastely/internal/errors"
)

type APIError struct {
	Code    string `json:"code"`
	Message string `json:"message"`
	Details string `json:"details,omitempty"`
}

func HandleServiceError(w http.ResponseWriter, operation string, err error) {
	slog.Error("Service error",
		slog.String("operation", operation),
		slog.String("error", err.Error()),
	)

	switch {
	case errors.Is(err, context.DeadlineExceeded) || errors.Is(err, context.Canceled):
		RespondError(w, http.StatusGatewayTimeout, "operation timed out", err)
	case errors.Is(err, ierrors.ErrInvalidInput):
		RespondError(w, http.StatusBadRequest, "invalid input provided", err)
	case errors.Is(err, ierrors.ErrValidation):
		RespondError(w, http.StatusBadRequest, "validation error", err)
	case errors.Is(err, ierrors.ErrNotFound):
		RespondError(w, http.StatusNotFound, "resource not found", err)
	case errors.Is(err, ierrors.ErrResourceLimitExceeded):
		RespondError(w, http.StatusForbidden, "resource limit exceeded", err)
	default:
		RespondError(w, http.StatusInternalServerError, "internal server error", nil)
	}
}

func RespondError(w http.ResponseWriter, status int, message string, err error) {
	response := APIError{
		Code:    strconv.Itoa(status),
		Message: message,
	}

	if err != nil && status < 500 {
		response.Details = err.Error()
	}

	RespondJSON(w, status, response)
}

func RespondJSON(w http.ResponseWriter, status int, data any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	if err := json.NewEncoder(w).Encode(data); err != nil {
		slog.Error("Error encoding response", slog.String("error", err.Error()))
		http.Error(w, err.Error(), http.StatusInternalServerError)
	}
}
