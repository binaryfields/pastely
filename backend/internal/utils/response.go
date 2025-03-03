package utils

import (
	"errors"
	ierr "pastely/internal/errors"
	"strconv"

	"encoding/json"
	"log"
	"net/http"
)

type APIError struct {
	Code    string `json:"code"`
	Message string `json:"message,omitempty"`
	Details string `json:"details,omitempty"`
}

func HandleServiceError(w http.ResponseWriter, operation string, err error) {
	log.Printf("%s error: %v", operation, err)

	switch {
	case errors.Is(err, ierr.ErrInvalidInput):
		RespondError(w, http.StatusBadRequest, "invalid input provided", err)
	case errors.Is(err, ierr.ErrValidation):
		RespondError(w, http.StatusBadRequest, "validation error", err)
	case errors.Is(err, ierr.ErrNotFound):
		RespondError(w, http.StatusNotFound, "resource not found", err)
	case errors.Is(err, ierr.ErrResourceLimitExceeded):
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
		log.Printf("Error encoding JSON response: %v", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
	}
}
