package httpx

import (
	"context"
	"net/http"
)

type ErrorResponse struct {
	Error   string `json:"error"`
	Message string `json:"message,omitempty"`
}

func Error(ctx context.Context, w http.ResponseWriter, status int, err string, message string) {
	Json(w, status, ErrorResponse{
		Error:   err,
		Message: message,
	})
}
