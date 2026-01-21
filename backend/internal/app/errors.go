package app

import (
	"database/sql"
	"errors"
)

var (
	ErrUnauthorized          = errors.New("unauthorized")
	ErrForbidden             = errors.New("forbidden")
	ErrInvalidInput          = errors.New("invalid input")
	ErrNotFound              = errors.New("not found")
	ErrResourceLimitExceeded = errors.New("resource limit exceeded")
	ErrValidation            = errors.New("validation failed")
	ErrDuplicateEmail        = errors.New("email already exists")
)

func MapNotFound(err error) error {
	if errors.Is(err, sql.ErrNoRows) {
		return ErrNotFound
	}
	return err
}
