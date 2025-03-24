package httpx

import (
	"context"
	"errors"
	"net/http"

	ierrors "pastely/internal/errors"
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
	context.Canceled:                 http.StatusGatewayTimeout,
	context.DeadlineExceeded:         http.StatusGatewayTimeout,
	ierrors.ErrUnauthorized:          http.StatusUnauthorized,
	ierrors.ErrForbidden:             http.StatusForbidden,
	ierrors.ErrInvalidInput:          http.StatusBadRequest,
	ierrors.ErrNotFound:              http.StatusNotFound,
	ierrors.ErrResourceLimitExceeded: http.StatusTooManyRequests,
	ierrors.ErrValidation:            http.StatusBadRequest,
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
