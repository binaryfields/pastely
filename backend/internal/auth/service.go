package auth

import (
	"context"
	"errors"
	"fmt"

	"pastely/internal/app"
	"pastely/internal/platform/database"
	"pastely/internal/platform/security"

	"github.com/jackc/pgx/v5/pgconn"
)

const (
	uniqueViolationCode = "23505"
)

type Service struct {
	tokenService security.TokenService
	hasher       security.PasswordHasher
	repo         Repository
}

func NewService(tokenService security.TokenService, hasher security.PasswordHasher, repo Repository) *Service {
	return &Service{
		tokenService: tokenService,
		hasher:       hasher,
		repo:         repo,
	}
}

func (s *Service) Login(ctx context.Context, email, password string) (*database.User, *security.Tokens, error) {
	user, err := s.repo.GetUserByEmail(ctx, email)
	if err != nil {
		return nil, nil, app.ErrUnauthorized
	}

	if err := s.hasher.Verify(user.Password, password); err != nil {
		return nil, nil, app.ErrUnauthorized
	}

	tokens, err := s.tokenService.GenerateTokens(user.ID, user.Username)
	if err != nil {
		return nil, nil, err
	}

	return user, tokens, nil
}

func (s *Service) Register(ctx context.Context, email, password, username string) (*database.User, *security.Tokens, error) {
	hashedPassword, err := s.hasher.Hash(password)
	if err != nil {
		return nil, nil, fmt.Errorf("hash password: %w", err)
	}

	user, err := s.repo.CreateUser(ctx, &database.CreateUserParams{
		Email:    email,
		Password: hashedPassword,
		Username: username,
	})
	if err != nil {
		var pgErr *pgconn.PgError
		if errors.As(err, &pgErr) && pgErr.Code == uniqueViolationCode {
			return nil, nil, app.ErrDuplicateEmail
		}
		return nil, nil, fmt.Errorf("create user: %w", err)
	}

	tokens, err := s.tokenService.GenerateTokens(user.ID, user.Username)
	if err != nil {
		return nil, nil, fmt.Errorf("generate tokens: %w", err)
	}

	return user, tokens, nil
}

func (s *Service) RefreshToken(ctx context.Context, refreshToken string) (*security.Tokens, error) {
	newTokens, err := s.tokenService.RefreshToken(refreshToken)
	if err != nil {
		return nil, fmt.Errorf("refresh token: %w", err)
	}

	return newTokens, nil
}
