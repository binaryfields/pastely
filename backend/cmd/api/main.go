package main

import (
	"flag"
	"fmt"
	"log/slog"
	"net/http"
	"pastely/internal/auth"
	"pastely/internal/config"
	"pastely/internal/db"
	"pastely/internal/handler"
	"pastely/internal/httpx"
	"pastely/internal/repository"
	"pastely/internal/service"

	imiddleware "pastely/internal/middleware"

	"github.com/go-chi/chi/v5/middleware"
	"github.com/justinas/alice"
)

var configFile = flag.String("f", "etc/config.yaml", "the config file")

func main() {
	config := config.MustLoad(*configFile)

	db := db.MustConnect(config.Database.URL)
	defer db.Close()

	jwtService := auth.NewJWTService(config.Auth.Issuer, config.Auth.Secret, config.Auth.AccessExpiry, config.Auth.RefreshExpiry)
	userRepo := repository.NewUserRepo(db)
	authService := service.NewAuthService(jwtService, userRepo)
	authHandler := handler.NewAuthHandler(authService)
	authMiddleware := imiddleware.AuthMiddleware(jwtService)

	snippetRepo := repository.NewSnippetRepo(db)
	snippetService := service.NewSnippetService(snippetRepo)
	snippetHandler := handler.NewSnippetHandler(snippetService)

	routes := http.NewServeMux()
	handler.SetupRoutes(routes, authMiddleware, authHandler, snippetHandler)

	wrappedRoutes := alice.New(
		middleware.RequestID,
		middleware.RealIP,
		middleware.Logger,
		middleware.Recoverer,
		middleware.Timeout(config.Server.Timeout),
	).Then(routes)

	server := httpx.NewServer(config.Server, wrappedRoutes)
	defer server.Stop()

	slog.Info("Starting server...", slog.String("address", fmt.Sprintf("%s:%d", config.Server.Host, config.Server.Port)))
	server.Start()
}
