package httpx

import (
	"context"
	"errors"
	"net/http"

	"pastely/internal/domain"
)

type apiError struct {
	Code    int    `json:"code"`
	Message string `json:"message"`
	Details string `json:"details,omitempty"`
}

func newAPIError(code int, message string) *apiError {
	return &apiError{
		Code:    code,
		Message: message,
		Details: "",
	}
}

var errorStatusMap = map[error]int{
	context.Canceled:                http.StatusGatewayTimeout,
	context.DeadlineExceeded:        http.StatusGatewayTimeout,
	domain.ErrUnauthorized:          http.StatusUnauthorized,
	domain.ErrForbidden:             http.StatusForbidden,
	domain.ErrInvalidInput:          http.StatusBadRequest,
	domain.ErrNotFound:              http.StatusNotFound,
	domain.ErrResourceLimitExceeded: http.StatusTooManyRequests,
	domain.ErrValidation:            http.StatusBadRequest,
}

func getErrorStatusCode(err error) int {
	for knownErr, status := range errorStatusMap {
		if errors.Is(err, knownErr) {
			return status
		}
	}
	return http.StatusInternalServerError
}

func Error(ctx context.Context, w http.ResponseWriter, err error) {
	status := getErrorStatusCode(err)
	apiErr := newAPIError(status, err.Error())

	if err != nil && status < 500 {
		apiErr.Details = err.Error()
	}

	Json(w, status, apiErr)
}
