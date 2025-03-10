package server

import (
	"context"
	"fmt"
	"log/slog"
	"net/http"
	"pastely/internal/config"
	"time"
)

type Server struct {
	server *http.Server
	config *config.Config
}

func New(config *config.Config, handler http.Handler) *Server {
	return &Server{
		server: &http.Server{
			Addr:         fmt.Sprintf("%s:%d", config.ServerHost, config.ServerPort),
			Handler:      handler,
			ReadTimeout:  15 * time.Second,
			WriteTimeout: 15 * time.Second,
			IdleTimeout:  60 * time.Second,
		},
		config: config,
	}
}

func (s *Server) Start() error {
	slog.Info("Starting server...",
		slog.String("host", s.config.ServerHost),
		slog.Int("port", int(s.config.ServerPort)))

	if err := s.server.ListenAndServe(); err != nil && err != http.ErrServerClosed {
		slog.Error("Server start", slog.String("error", err.Error()))
		return fmt.Errorf("server start: %w", err)
	}

	return nil
}

func (s *Server) Shutdown(ctx context.Context) error {
	slog.Info("Server shutting down...")

	if err := s.server.Shutdown(ctx); err != nil {
		slog.Error("Server shutdown", slog.String("error", err.Error()))
		return fmt.Errorf("server shutdown: %w", err)
	}

	slog.Info("Server stopped")
	return nil
}
