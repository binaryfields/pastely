package errors

import "errors"

var (
	ErrInvalidInput          = errors.New("invalid input")
	ErrNotFound              = errors.New("not found")
	ErrResourceLimitExceeded = errors.New("resource limit exceeded")
	ErrValidation            = errors.New("validation failed")
)
