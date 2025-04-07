package auth

import (
	"pastely/internal/platform/database/sqlc"
)

type AuthResponse struct {
	User   UserResponse `json:"user"`
	Tokens Tokens       `json:"token"`
}

type LoginRequest struct {
	Email    string `json:"email" validate:"required,email"`
	Password string `json:"password" validate:"required"`
}

type RegisterRequest struct {
	Email    string `json:"email" validate:"required,email"`
	Password string `json:"password" validate:"required,min=8"`
	Name     string `json:"name" validate:"required"`
}

type RefreshTokenRequest struct {
	RefreshToken string `json:"refresh_token" validate:"required"`
}

type UserResponse struct {
	ID    int64  `json:"id"`
	Email string `json:"email"`
	Name  string `json:"name"`
}

func ToAuthResponse(user *sqlc.User, tokens *Tokens) *AuthResponse {
	return &AuthResponse{
		User:   *ToUserResponse(user),
		Tokens: *tokens,
	}
}

func ToUserResponse(user *sqlc.User) *UserResponse {
	return &UserResponse{
		ID:    user.ID,
		Email: user.Email,
		Name:  user.Name,
	}
}
