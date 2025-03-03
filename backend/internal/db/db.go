package db

import (
	"database/sql"
	"fmt"
	"log"
	"pastely/internal/config"
	"time"

	_ "github.com/jackc/pgx/v5/stdlib"
)

func NewDB(config *config.Config) (*sql.DB, error) {
	dsn := fmt.Sprintf("postgres://%s:%s@%s:%d/%s?sslmode=disable",
		config.DBUser, config.DBPassword, config.DBHost, config.DBPort, config.DBName)

	db, err := sql.Open("pgx", dsn)
	if err != nil {
		log.Fatalf("connect database: %v", err)
	}

	db.SetMaxOpenConns(25)
	db.SetMaxIdleConns(25)
	db.SetConnMaxLifetime(5 * time.Minute)

	if err := db.Ping(); err != nil {
		log.Fatalf("ping database: %v", err)
	}

	return db, err
}
