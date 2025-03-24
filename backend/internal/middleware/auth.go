package middleware

import (
	"context"
	"net/http"
	"pastely/internal/auth"
	ierrors "pastely/internal/errors"
	"pastely/internal/httpx"
	"strings"
)

func AuthMiddleware(jwtService *auth.JWTService) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			authHeader := r.Header.Get("Authorization")
			if authHeader == "" {
				httpx.Error(r.Context(), w, ierrors.ErrUnauthorized)
				return
			}

			parts := strings.Split(authHeader, " ")
			if len(parts) != 2 || parts[0] != "Bearer" {
				httpx.Error(r.Context(), w, ierrors.ErrUnauthorized)
				return
			}
			tokenString := parts[1]

			claims, err := jwtService.ValidateToken(tokenString)
			if err != nil {
				httpx.Error(r.Context(), w, err)
				return
			}

			session := &auth.Session{
				UserID: claims.UserID,
				Email:  claims.Email,
			}

			ctx := context.WithValue(r.Context(), auth.SessionKey, session)

			next.ServeHTTP(w, r.WithContext(ctx))
		})
	}
}
