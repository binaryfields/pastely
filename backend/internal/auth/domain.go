package auth

import (
	"time"

	"pastely/internal/platform/apperr"
)

type User struct {
	ID           int64
	Email        string
	Username     string
	PasswordHash string
	CreatedAt    time.Time
	UpdatedAt    time.Time
}

var (
	ErrInvalidCredentials = apperr.New(apperr.Unauthorized, "invalid email or password")
	ErrUserNotFound       = apperr.New(apperr.NotFound, "user not found")
	ErrEmailTaken         = apperr.New(apperr.Conflict, "email already in use")
	ErrUsernameTaken      = apperr.New(apperr.Conflict, "username already taken")
)
