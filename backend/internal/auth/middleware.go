package auth

import (
	"net/http"
	"strings"

	"pastely/internal/platform/authctx"
	"pastely/internal/platform/httpx"
	"pastely/internal/platform/token"
)

func Middleware(validator token.Validator) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			authHeader := r.Header.Get("Authorization")
			if authHeader == "" {
				next.ServeHTTP(w, r)
				return
			}

			parts := strings.Split(authHeader, " ")
			if len(parts) != 2 || parts[0] != "Bearer" {
				httpx.Error(w, authctx.ErrUnauthenticated)
				return
			}

			claims, err := validator.ValidateToken(parts[1])
			if err != nil {
				httpx.Error(w, authctx.ErrUnauthenticated)
				return
			}

			p := authctx.Principal{UserID: claims.UserID, Role: authctx.RoleUser}
			next.ServeHTTP(w, r.WithContext(authctx.WithPrincipal(r.Context(), p)))
		})
	}
}
