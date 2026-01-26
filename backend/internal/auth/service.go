package auth

import (
	"context"
	"errors"
	"fmt"

	"pastely/internal/platform/authctx"
	"pastely/internal/platform/password"
	"pastely/internal/platform/token"
)

type Service struct {
	tokenService token.Service
	hasher       password.Hasher
	repo         Repository
}

func NewService(tokenService token.Service, hasher password.Hasher, repo Repository) *Service {
	return &Service{
		tokenService: tokenService,
		hasher:       hasher,
		repo:         repo,
	}
}

func (s *Service) Login(ctx context.Context, email, password string) (*User, *token.Tokens, error) {
	user, err := s.repo.ByEmail(ctx, email)
	if err != nil {
		if errors.Is(err, ErrUserNotFound) {
			return nil, nil, ErrInvalidCredentials
		}
		return nil, nil, err
	}

	if err := s.hasher.Verify(user.PasswordHash, password); err != nil {
		return nil, nil, ErrInvalidCredentials
	}

	tokens, err := s.tokenService.GenerateTokens(user.ID, user.Username)
	if err != nil {
		return nil, nil, err
	}

	return user, tokens, nil
}

func (s *Service) Register(ctx context.Context, email, password, username string) (*User, *token.Tokens, error) {
	hashedPassword, err := s.hasher.Hash(password)
	if err != nil {
		return nil, nil, fmt.Errorf("hash password: %w", err)
	}

	user, err := s.repo.Create(ctx, &User{
		Email:        email,
		Username:     username,
		PasswordHash: hashedPassword,
	})
	if err != nil {
		return nil, nil, err
	}

	tokens, err := s.tokenService.GenerateTokens(user.ID, user.Username)
	if err != nil {
		return nil, nil, fmt.Errorf("generate tokens: %w", err)
	}

	return user, tokens, nil
}

func (s *Service) RefreshToken(ctx context.Context, refreshToken string) (*token.Tokens, error) {
	newTokens, err := s.tokenService.RefreshToken(refreshToken)
	if err != nil {
		if errors.Is(err, token.ErrInvalidToken) {
			return nil, authctx.ErrUnauthenticated
		}
		return nil, fmt.Errorf("refresh token: %w", err)
	}

	return newTokens, nil
}
