package app

import (
	"database/sql"
	"fmt"
	"log/slog"
	"pastely/internal/config"
	"pastely/internal/handler"
	"pastely/internal/repository"
	"pastely/internal/router"
	"pastely/internal/server"
	"pastely/internal/service"
	"time"

	_ "github.com/jackc/pgx/v5/stdlib"
)

type Application struct {
	Config         *config.Config
	DB             *sql.DB
	Server         *server.Server
	SnippetRepo    repository.SnippetRepo
	SnippetService service.SnippetService
}

func New(configPath string) (*Application, error) {
	config, err := config.LoadConfig(configPath)
	if err != nil {
		return nil, err
	}

	slog.Info("Initializing application",
		slog.String("config_path", configPath),
		slog.String("log_level", config.LogLevel.String()),
	)

	db, err := newDB(config.DatabaseURL)
	if err != nil {
		return nil, err
	}

	snippetRepo := repository.NewSnippetDBRepo(db)
	snippetService := service.NewSnippetService(snippetRepo)
	snippetHandler := handler.NewSnippetHandler(snippetService)

	router := router.NewRouter(snippetHandler)
	handler := router.Setup(config)
	server := server.New(config, handler)

	return &Application{
		Config:         config,
		DB:             db,
		Server:         server,
		SnippetRepo:    snippetRepo,
		SnippetService: snippetService,
	}, nil
}

func (a *Application) Shutdown() error {
	slog.Info("Shutting down application...")

	if a.DB != nil {
		if err := a.DB.Close(); err != nil {
			return err
		}
	}
	return nil
}

func newDB(databaseURL string) (*sql.DB, error) {
	slog.Info("Connecting to database", slog.String("dsn", databaseURL))

	db, err := sql.Open("pgx", databaseURL)
	if err != nil {
		slog.Error("Connect database", slog.String("error", err.Error()))
		return nil, fmt.Errorf("connect database: %w", err)
	}

	db.SetMaxOpenConns(25)
	db.SetMaxIdleConns(25)
	db.SetConnMaxLifetime(5 * time.Minute)

	if err := db.Ping(); err != nil {
		slog.Error("Ping database", slog.String("error", err.Error()))
		return nil, fmt.Errorf("ping database: %w", err)
	}

	return db, err
}
