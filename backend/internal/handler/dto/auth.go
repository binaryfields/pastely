package dto

import (
	"pastely/internal/auth"
	"pastely/internal/db"
)

type AuthResponse struct {
	User   UserResponse `json:"user"`
	Tokens auth.Tokens  `json:"token"`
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

func ToAuthResponse(user *db.User, tokenPair *auth.Tokens) *AuthResponse {
	return &AuthResponse{
		User:   *ToUserResponse(user),
		Tokens: *tokenPair,
	}
}

func ToUserResponse(user *db.User) *UserResponse {
	return &UserResponse{
		ID:    user.ID,
		Email: user.Email,
		Name:  user.Name,
	}
}
