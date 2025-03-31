package main

import (
	"flag"
	"log/slog"
	"net/http"
	"os"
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

func main() {
	configPath := flag.String("config", "config.yaml", "path to config file")
	flag.Parse()

	slog.SetDefault(slog.New(slog.NewJSONHandler(os.Stdout, &slog.HandlerOptions{
		Level: slog.LevelInfo,
	})))

	config := config.MustLoad(*configPath)

	db := db.MustConnect(config.Database)
	defer db.Close()

	userRepo := repository.NewUserRepo(db)
	snippetRepo := repository.NewSnippetRepo(db)

	jwtService := auth.NewJWTService(config.Auth)
	authService := service.NewAuthService(jwtService, userRepo)
	snippetService := service.NewSnippetService(snippetRepo)

	authMiddleware := imiddleware.AuthMiddleware(jwtService)
	authHandler := handler.NewAuthHandler(authService)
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

	server.Start()
}
