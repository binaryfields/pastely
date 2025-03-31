package db

import (
	"database/sql"
	"fmt"
	"log/slog"
	"os"
	"time"

	_ "github.com/jackc/pgx/v5/stdlib"
)

type DBConfig struct {
	Host     string
	Port     int
	User     string
	Password string
	Database string
}

func Connect(config DBConfig) (*sql.DB, error) {
	url := fmt.Sprintf("postgres://%s:%s@%s:%d/%s?sslmode=disable",
		config.User,
		config.Password,
		config.Host,
		config.Port,
		config.Database)

	db, err := sql.Open("pgx", url)
	if err != nil {
		return nil, fmt.Errorf("connect database: %w", err)
	}

	db.SetMaxOpenConns(25)
	db.SetMaxIdleConns(25)
	db.SetConnMaxLifetime(5 * time.Minute)

	if err := db.Ping(); err != nil {
		return nil, fmt.Errorf("ping database: %w", err)
	}

	return db, nil
}

func MustConnect(config DBConfig) *sql.DB {
	db, err := Connect(config)
	if err != nil {
		slog.Error("Failed to connect to database",
			slog.String("error", err.Error()))
		os.Exit(1)
	}
	return db
}
