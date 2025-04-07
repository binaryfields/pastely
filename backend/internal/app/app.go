package app

import (
	"database/sql"
	"net/http"

	"pastely/internal/feature/auth"
	"pastely/internal/feature/snippet"
	"pastely/internal/platform/config"
	"pastely/internal/platform/httpx"

	"github.com/go-chi/chi/v5/middleware"
	"github.com/justinas/alice"
)

type App struct {
	Config *config.Config
	Server *httpx.Server
}

func New(cfg *config.Config, db *sql.DB) *App {
	router := http.NewServeMux()

	userRepo := auth.NewPostgresRepository(db)
	jwtSvc := auth.NewJWTService(cfg.Auth)
	authSvc := auth.NewService(jwtSvc, userRepo)
	authHandler := auth.NewHandler(authSvc)
	authMW := auth.Middleware(jwtSvc)
	auth.RegisterRoutes(router, authHandler)

	snippetRepo := snippet.NewPostgresRepository(db)
	snippetSvc := snippet.NewService(snippetRepo)
	snippetHandler := snippet.NewHandler(snippetSvc)
	snippet.RegisterRoutes(router, snippetHandler, authMW)

	wrappedRoutes := alice.New(
		middleware.RequestID,
		middleware.RealIP,
		middleware.Logger,
		middleware.Recoverer,
		middleware.Timeout(cfg.Server.Timeout),
	).Then(router)

	server := httpx.NewServer(cfg.Server, wrappedRoutes)

	return &App{
		Config: cfg,
		Server: server,
	}
}

func (a *App) Start() {
	a.Server.Start()
}

func (a *App) Stop() {
	a.Server.Stop()
}
