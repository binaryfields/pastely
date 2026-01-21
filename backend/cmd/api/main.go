package main

import (
	"flag"
	"fmt"
	"log/slog"
	"net/http"
	"os"

	"pastely/internal/platform/config"
	"pastely/internal/platform/database"
	"pastely/internal/platform/httpx"
	"pastely/internal/platform/httpx/middleware"
)

func main() {
	configPath := flag.String("config", "config.yaml", "path to config file")
	flag.Parse()

	slog.SetDefault(slog.New(slog.NewJSONHandler(os.Stdout, &slog.HandlerOptions{
		Level: slog.LevelInfo,
	})))

	cfg := config.MustLoad(*configPath)

	db := database.MustConnect(cfg.Database.ConnectionURL())
	defer db.Close()

	container := MustNew(cfg, db)

	router := http.NewServeMux()
	RegisterRoutes(router, container)

	wrappedRoutes := middleware.Chain(
		middleware.CORS,
		middleware.RequestID,
		middleware.RealIP,
		middleware.Logger,
		middleware.Recoverer,
		middleware.Timeout(cfg.Server.Timeout),
	)(router)

	addr := fmt.Sprintf("%s:%d", cfg.Server.Host, cfg.Server.Port)
	server := httpx.NewServer(addr, wrappedRoutes)
	defer server.Stop()

	server.Start()
}
