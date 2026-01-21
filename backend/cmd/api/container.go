package main

import (
	"pastely/internal/auth"
	"pastely/internal/platform/clock"
	"pastely/internal/platform/config"
	"pastely/internal/platform/database"
	"pastely/internal/platform/httpx/middleware"
	"pastely/internal/platform/id"
	"pastely/internal/platform/security"
	"pastely/internal/snippet"
)

type Container struct {
	Config                 *config.Config
	DB                     *database.DB
	AuthMiddleware         middleware.Middleware
	OptionalAuthMiddleware middleware.Middleware
	AuthService            *auth.Service
	SnippetService         *snippet.Service
}

func MustNew(cfg *config.Config, db *database.DB) *Container {
	clk := clock.NewRealClock()
	idGen := id.NewNanoIDGenerator()

	jwtSvc := security.NewJWTService(clk, cfg.Auth.Issuer, cfg.Auth.Secret, cfg.Auth.AccessExpiry, cfg.Auth.RefreshExpiry)
	hasher := security.NewBcryptHasher()
	authSvc := auth.NewService(jwtSvc, hasher, db)
	authMW := auth.Middleware(jwtSvc)
	optionalAuthMW := auth.OptionalMiddleware(jwtSvc)

	snippetSvc := snippet.NewService(db, clk, idGen)

	return &Container{
		Config:                 cfg,
		DB:                     db,
		AuthMiddleware:         authMW,
		OptionalAuthMiddleware: optionalAuthMW,
		AuthService:            authSvc,
		SnippetService:         snippetSvc,
	}
}
