package service

import (
	"context"
	"fmt"
	"pastely/internal/auth"
	"pastely/internal/db"
	ierrors "pastely/internal/errors"
	"pastely/internal/repository"
	"time"

	"golang.org/x/crypto/bcrypt"
)

type AuthService struct {
	jwtService *auth.JWTService
	userRepo   repository.UserRepo
}

func NewAuthService(jwtService *auth.JWTService, userRepo repository.UserRepo) *AuthService {
	return &AuthService{
		jwtService: jwtService,
		userRepo:   userRepo,
	}
}

func (s *AuthService) Login(ctx context.Context, email, password string) (*db.User, *auth.Tokens, error) {
	user, err := s.userRepo.GetByEmail(ctx, email)
	if err != nil {
		return nil, nil, ierrors.ErrUnauthorized
	}

	if err := s.verifyPassword(user.Password, password); err != nil {
		return nil, nil, ierrors.ErrUnauthorized
	}

	tokens, err := s.jwtService.GenerateTokens(user.ID, user.Email)
	if err != nil {
		return nil, nil, err
	}

	return user, tokens, nil
}

func (s *AuthService) Register(ctx context.Context, email, password, name string) (*db.User, *auth.Tokens, error) {
	existingUser, err := s.userRepo.GetByEmail(ctx, email)
	if err == nil && existingUser != nil {
		return nil, nil, fmt.Errorf("user with email %s already exists: %w", email, ierrors.ErrValidation)
	}

	hashedPassword, err := s.hashPassword(password)
	if err != nil {
		return nil, nil, fmt.Errorf("hash password: %w", err)
	}

	now := time.Now()
	user := &db.User{
		Email:     email,
		Password:  hashedPassword,
		Name:      name,
		CreatedAt: now,
		UpdatedAt: now,
	}

	if err := s.userRepo.Create(ctx, user); err != nil {
		return nil, nil, fmt.Errorf("create user: %w", err)
	}

	user, err = s.userRepo.GetByEmail(ctx, email)
	if err != nil {
		return nil, nil, fmt.Errorf("get created user: %w", err)
	}

	tokens, err := s.jwtService.GenerateTokens(int64(user.ID), user.Email)
	if err != nil {
		return nil, nil, fmt.Errorf("generate tokens: %w", err)
	}

	return user, tokens, nil
}

func (s *AuthService) RefreshToken(ctx context.Context, refreshToken string) (*auth.Tokens, error) {
	newTokens, err := s.jwtService.RefreshToken(refreshToken)
	if err != nil {
		return nil, fmt.Errorf("refresh token: %w", err)
	}

	return newTokens, nil
}

func (s *AuthService) hashPassword(password string) (string, error) {
	hashedBytes, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		return "", fmt.Errorf("generate password hash: %w", err)
	}
	return string(hashedBytes), nil
}

func (s *AuthService) verifyPassword(hashedPassword, password string) error {
	return bcrypt.CompareHashAndPassword([]byte(hashedPassword), []byte(password))
}
