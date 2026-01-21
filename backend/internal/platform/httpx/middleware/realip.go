package middleware

import (
	"net"
	"net/http"
	"strings"
)

func RealIP(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if ip := realIP(r); ip != "" {
			r.RemoteAddr = ip
		}
		next.ServeHTTP(w, r)
	})
}

func realIP(r *http.Request) string {
	for _, header := range []string{"True-Client-IP", "X-Real-IP", "X-Forwarded-For"} {
		val := r.Header.Get(header)
		if val == "" {
			continue
		}
		if i := strings.IndexByte(val, ','); i > 0 {
			val = val[:i]
		}
		val = strings.TrimSpace(val)
		if net.ParseIP(val) != nil {
			return val
		}
	}
	return ""
}
