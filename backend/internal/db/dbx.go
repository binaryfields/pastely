package db

import (
	"database/sql"
	"log"
	"time"
)

func Connect(dbURL string) (*sql.DB, error) {
	db, err := sql.Open("pgx", dbURL)
	if err != nil {
		return nil, err
	}

	db.SetMaxOpenConns(25)
	db.SetMaxIdleConns(25)
	db.SetConnMaxLifetime(5 * time.Minute)

	if err := db.Ping(); err != nil {
		return nil, err
	}

	return db, nil
}

func MustConnect(dbURL string) *sql.DB {
	db, err := Connect(dbURL)
	if err != nil {
		log.Fatalf("failed to connect to database %s: %s", dbURL, err.Error())
	}
	return db
}
