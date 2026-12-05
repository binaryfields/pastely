package main

import (
	"flag"
	"fmt"
	"log/slog"
	"net/http"
	"os"
	"strings"

	"pastely/internal/auth"
	"pastely/internal/platform/config"
	"pastely/internal/platform/database"
	"pastely/internal/platform/httpx"
	"pastely/internal/platform/httpx/middleware"
	"pastely/internal/snippet"
	"pastely/internal/web"
)

func main() {
	configPath := flag.String("config", "config.yaml", "path to config file")
	flag.Parse()

	slog.SetDefault(slog.New(slog.NewJSONHandler(os.Stdout, &slog.HandlerOptions{
		Level: slog.LevelInfo,
	})))

	cfg := config.MustLoad(*configPath)

	pool := database.MustOpen(cfg.Database.ConnectionURL())
	defer pool.Close()

	container := MustNew(cfg, pool)

	router := http.NewServeMux()
	auth.RegisterRoutes(router, auth.NewHandler(container.AuthService))
	snippet.RegisterRoutes(router, snippet.NewHandler(container.SnippetService))
	if container.WebHandler != nil {
		web.RegisterRoutes(router, container.WebHandler)
	}

	wrappedRoutes := middleware.Chain(
		middleware.CORS,
		middleware.RequestID,
		middleware.RealIP,
		middleware.Logger,
		middleware.Recoverer,
		middleware.Timeout(cfg.Server.Timeout),
		authIdentify(container.AuthMiddleware),
	)(router)

	addr := fmt.Sprintf("%s:%d", cfg.Server.Host, cfg.Server.Port)
	server := httpx.NewServer(addr, wrappedRoutes)
	defer server.Stop()

	server.Start()
}

func authIdentify(authMW middleware.Middleware) middleware.Middleware {
	return func(next http.Handler) http.Handler {
		identified := authMW(next)
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			if strings.HasPrefix(r.URL.Path, "/v1/auth/") {
				next.ServeHTTP(w, r)
				return
			}
			identified.ServeHTTP(w, r)
		})
	}
}
