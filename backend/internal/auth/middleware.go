package auth

import (
	"net/http"
	"strings"

	"pastely/internal/platform/httpx"
	"pastely/internal/platform/security"
	"pastely/internal/platform/session"
)

func Middleware(validator security.TokenValidator) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			authHeader := r.Header.Get("Authorization")
			if authHeader == "" {
				httpx.Error(r.Context(), w, http.StatusUnauthorized, "unauthorized", "invalid session")
				return
			}

			parts := strings.Split(authHeader, " ")
			if len(parts) != 2 || parts[0] != "Bearer" {
				httpx.Error(r.Context(), w, http.StatusUnauthorized, "unauthorized", "invalid session")
				return
			}
			tokenString := parts[1]

			claims, err := validator.ValidateToken(tokenString)
			if err != nil {
				httpx.Error(r.Context(), w, http.StatusUnauthorized, "unauthorized", "invalid session")
				return
			}

			sess := &session.Session{
				UserID:   claims.UserID,
				Username: claims.Username,
			}

			ctx := session.SetSession(r.Context(), sess)

			next.ServeHTTP(w, r.WithContext(ctx))
		})
	}
}

func OptionalMiddleware(validator security.TokenValidator) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			authHeader := r.Header.Get("Authorization")
			if authHeader != "" {
				parts := strings.Split(authHeader, " ")
				if len(parts) == 2 && parts[0] == "Bearer" {
					claims, err := validator.ValidateToken(parts[1])
					if err == nil {
						sess := &session.Session{
							UserID:   claims.UserID,
							Username: claims.Username,
						}
						r = r.WithContext(session.SetSession(r.Context(), sess))
					}
				}
			}

			next.ServeHTTP(w, r)
		})
	}
}
