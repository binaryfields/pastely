package main

import (
	"flag"
	"log/slog"
	"os"

	"pastely/internal/app"
	"pastely/internal/platform/config"
	"pastely/internal/platform/database"
)

func main() {
	configPath := flag.String("config", "config.yaml", "path to config file")
	flag.Parse()

	slog.SetDefault(slog.New(slog.NewJSONHandler(os.Stdout, &slog.HandlerOptions{
		Level: slog.LevelInfo,
	})))

	cfg := config.MustLoad(*configPath)

	db := database.MustConnect(cfg.Database)
	defer db.Close()

	application := app.New(cfg, db)
	defer application.Stop()

	application.Start()
}
