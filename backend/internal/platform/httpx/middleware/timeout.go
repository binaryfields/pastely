package middleware

import (
	"net/http"
	"time"
)

func Timeout(dt time.Duration) Middleware {
	return func(next http.Handler) http.Handler {
		return http.TimeoutHandler(next, dt, "request timeout")
	}
}
