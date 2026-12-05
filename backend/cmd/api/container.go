package main

import (
	"log/slog"
	"os"

	"github.com/jackc/pgx/v5/pgxpool"

	"pastely/internal/auth"
	"pastely/internal/platform/clock"
	"pastely/internal/platform/config"
	"pastely/internal/platform/httpx/middleware"
	"pastely/internal/platform/id"
	"pastely/internal/platform/password"
	"pastely/internal/platform/token"
	"pastely/internal/snippet"
	"pastely/internal/web"
)

type Container struct {
	Config         *config.Config
	Pool           *pgxpool.Pool
	AuthMiddleware middleware.Middleware
	AuthService    *auth.Service
	SnippetService *snippet.Service
	// WebHandler is nil unless web.dir is configured.
	WebHandler *web.Handler
}

func MustNew(cfg *config.Config, pool *pgxpool.Pool) *Container {
	clk := clock.NewRealClock()
	idGen := id.NewNanoIDGenerator()

	authRepo := auth.NewPostgresRepository(pool)
	snippetRepo := snippet.NewPostgresRepository(pool)

	jwtSvc := token.NewJWTService(clk, cfg.Auth.Issuer, cfg.Auth.Secret, cfg.Auth.AccessExpiry, cfg.Auth.RefreshExpiry)
	hasher := password.NewBcryptHasher()
	authSvc := auth.NewService(jwtSvc, hasher, authRepo)
	authMW := auth.Middleware(jwtSvc)

	snippetSvc := snippet.NewService(snippetRepo, clk, idGen)

	var webHandler *web.Handler
	if cfg.Web.Dir != "" {
		h, err := web.NewHandler(os.DirFS(cfg.Web.Dir), webSnippets{service: snippetSvc}, cfg.Web.PublicURL)
		if err != nil {
			slog.Error("Failed to load the web frontend", slog.String("dir", cfg.Web.Dir), slog.String("error", err.Error()))
			os.Exit(1)
		}
		webHandler = h
	}

	return &Container{
		Config:         cfg,
		Pool:           pool,
		AuthMiddleware: authMW,
		AuthService:    authSvc,
		SnippetService: snippetSvc,
		WebHandler:     webHandler,
	}
}
