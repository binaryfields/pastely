package auth

import (
	"context"
	"fmt"
	"time"

	"pastely/internal/domain"
	"pastely/internal/platform/database/sqlc"

	"golang.org/x/crypto/bcrypt"
)

type Service struct {
	jwtService *JWTService
	repo       Repository
}

func NewService(jwtService *JWTService, repo Repository) *Service {
	return &Service{
		jwtService: jwtService,
		repo:       repo,
	}
}

func (s *Service) Login(ctx context.Context, email, password string) (*sqlc.User, *Tokens, error) {
	user, err := s.repo.GetByEmail(ctx, email)
	if err != nil {
		return nil, nil, domain.ErrUnauthorized
	}

	if err := s.verifyPassword(user.Password, password); err != nil {
		return nil, nil, domain.ErrUnauthorized
	}

	tokens, err := s.jwtService.GenerateTokens(user.ID, user.Email)
	if err != nil {
		return nil, nil, err
	}

	return user, tokens, nil
}

func (s *Service) Register(ctx context.Context, email, password, name string) (*sqlc.User, *Tokens, error) {
	existingUser, err := s.repo.GetByEmail(ctx, email)
	if err == nil && existingUser != nil {
		return nil, nil, fmt.Errorf("user with email %s already exists: %w", email, domain.ErrValidation)
	}

	hashedPassword, err := s.hashPassword(password)
	if err != nil {
		return nil, nil, fmt.Errorf("hash password: %w", err)
	}

	now := time.Now()
	user := &sqlc.User{
		Email:     email,
		Password:  hashedPassword,
		Name:      name,
		CreatedAt: now,
		UpdatedAt: now,
	}

	if err := s.repo.Create(ctx, user); err != nil {
		return nil, nil, fmt.Errorf("create user: %w", err)
	}

	user, err = s.repo.GetByEmail(ctx, email)
	if err != nil {
		return nil, nil, fmt.Errorf("get created user: %w", err)
	}

	tokens, err := s.jwtService.GenerateTokens(int64(user.ID), user.Email)
	if err != nil {
		return nil, nil, fmt.Errorf("generate tokens: %w", err)
	}

	return user, tokens, nil
}

func (s *Service) RefreshToken(ctx context.Context, refreshToken string) (*Tokens, error) {
	newTokens, err := s.jwtService.RefreshToken(refreshToken)
	if err != nil {
		return nil, fmt.Errorf("refresh token: %w", err)
	}

	return newTokens, nil
}

func (s *Service) hashPassword(password string) (string, error) {
	hashedBytes, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		return "", fmt.Errorf("generate password hash: %w", err)
	}
	return string(hashedBytes), nil
}

func (s *Service) verifyPassword(hashedPassword, password string) error {
	return bcrypt.CompareHashAndPassword([]byte(hashedPassword), []byte(password))
}
