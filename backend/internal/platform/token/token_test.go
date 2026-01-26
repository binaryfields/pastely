package token

import (
	"errors"
	"testing"
	"time"

	"pastely/internal/platform/clock/clocktest"
)

func newTestService() *JWTService {
	clk := clocktest.NewMock(time.Now())
	return NewJWTService(clk, "pastely-test", "test-secret", time.Hour, 24*time.Hour)
}

func TestValidateTokenRejectsRefreshToken(t *testing.T) {
	svc := newTestService()

	tokens, err := svc.GenerateTokens(42, "alice")
	if err != nil {
		t.Fatalf("GenerateTokens: %v", err)
	}

	claims, err := svc.ValidateToken(tokens.AccessToken)
	if err != nil {
		t.Fatalf("ValidateToken(access): unexpected error %v", err)
	}
	if claims.TokenType != tokenTypeAccess {
		t.Fatalf("access token type = %q, want %q", claims.TokenType, tokenTypeAccess)
	}
	if claims.UserID != 42 || claims.Username != "alice" {
		t.Fatalf("claims = %+v, want UserID 42 / alice", claims)
	}

	if _, err := svc.ValidateToken(tokens.RefreshToken); !errors.Is(err, ErrInvalidToken) {
		t.Fatalf("ValidateToken(refresh) error = %v, want ErrInvalidToken", err)
	}
}

func TestRefreshTokenRejectsAccessToken(t *testing.T) {
	svc := newTestService()

	tokens, err := svc.GenerateTokens(7, "bob")
	if err != nil {
		t.Fatalf("GenerateTokens: %v", err)
	}

	newTokens, err := svc.RefreshToken(tokens.RefreshToken)
	if err != nil {
		t.Fatalf("RefreshToken(refresh): unexpected error %v", err)
	}
	if newTokens.AccessToken == "" || newTokens.RefreshToken == "" {
		t.Fatalf("RefreshToken returned empty tokens: %+v", newTokens)
	}

	if _, err := svc.RefreshToken(tokens.AccessToken); !errors.Is(err, ErrInvalidToken) {
		t.Fatalf("RefreshToken(access) error = %v, want ErrInvalidToken", err)
	}
}
