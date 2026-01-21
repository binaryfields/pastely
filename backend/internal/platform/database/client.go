package database

import (
	"context"
	"database/sql"
	"fmt"
	"log/slog"
	"os"
	"time"

	_ "github.com/jackc/pgx/v5/stdlib"
)

type DB struct {
	*Queries
	conn *sql.DB
}

func NewDB(conn *sql.DB) *DB {
	return &DB{
		Queries: New(conn),
		conn:    conn,
	}
}

func Connect(connURL string) (*DB, error) {
	conn, err := sql.Open("pgx", connURL)
	if err != nil {
		return nil, fmt.Errorf("failed to open database: %w", err)
	}

	conn.SetMaxOpenConns(25)
	conn.SetMaxIdleConns(25)
	conn.SetConnMaxLifetime(5 * time.Minute)
	conn.SetConnMaxIdleTime(5 * time.Minute)

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	if err := conn.PingContext(ctx); err != nil {
		return nil, fmt.Errorf("failed to ping database: %w", err)
	}

	return &DB{
		Queries: New(conn),
		conn:    conn,
	}, nil
}

func MustConnect(connURL string) *DB {
	db, err := Connect(connURL)
	if err != nil {
		slog.Error("Failed to connect to database",
			slog.String("error", err.Error()))
		os.Exit(1)
	}
	return db
}

func (db *DB) Close() error {
	return db.conn.Close()
}

func (db *DB) ExecTx(ctx context.Context, fn func(*Queries) error) error {
	tx, err := db.conn.BeginTx(ctx, nil)
	if err != nil {
		return err
	}

	q := New(tx)
	err = fn(q)
	if err != nil {
		if rbErr := tx.Rollback(); rbErr != nil {
			return fmt.Errorf("tx error: %v, rollback error: %v", err, rbErr)
		}
		return err
	}

	return tx.Commit()
}
