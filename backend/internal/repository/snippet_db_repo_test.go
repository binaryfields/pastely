package repository_test

import (
	"context"
	"database/sql"
	"log"
	"os"
	"pastely/internal/config"
	"pastely/internal/db"
	"pastely/internal/errors"
	"pastely/internal/repository"
	"testing"
	"time"

	_ "github.com/jackc/pgx/v5/stdlib"
	gonanoid "github.com/matoous/go-nanoid/v2"
	"github.com/stretchr/testify/assert"
)

var testDB *sql.DB

func TestMain(m *testing.M) {
	if err := setup(); err != nil {
		log.Fatalf("setup: %v", err)
	}
	code := m.Run()

	if err := teardown(); err != nil {
		log.Fatalf("teardown: %v", err)
	}
	os.Exit(code)
}

func setup() error {
	config, err := config.LoadConfig("../../.env.test")
	if err != nil {
		log.Fatalf("failed to load config: %v", err)
	}

	testDB, err = sql.Open("pgx", config.DatabaseURL)
	if err != nil {
		log.Fatalf("failed to setup test database: %v", err)
	}

	return nil
}

func teardown() error {
	if testDB != nil {
		testDB.Close()
	}
	return nil
}

func TestSnippetDBRepo(t *testing.T) {
	t.Run("Create", func(t *testing.T) {
		repo := repository.NewSnippetDBRepo(testDB)

		snippetID, _ := gonanoid.New()
		snippet := &db.Snippet{
			ID:        snippetID,
			Title:     "test snippet",
			Content:   "test content",
			UserID:    1,
			ExpiresAt: time.Now().AddDate(0, 0, 1),
			CreatedAt: time.Now(),
		}

		err := repo.Create(context.Background(), snippet)

		assert.NoError(t, err)

		got, err := repo.GetByID(context.Background(), snippet.ID)
		assert.NoError(t, err)

		assert.Equal(t, snippet.Title, got.Title)
	})

	t.Run("Delete", func(t *testing.T) {
		repo := repository.NewSnippetDBRepo(testDB)

		snippetID, _ := gonanoid.New()
		snippet := &db.Snippet{
			ID:        snippetID,
			Title:     "test snippet",
			Content:   "test content",
			UserID:    1,
			ExpiresAt: time.Now().AddDate(0, 0, 1),
			CreatedAt: time.Now(),
		}

		err := repo.Create(context.Background(), snippet)

		assert.NoError(t, err)

		err = repo.Delete(context.Background(), snippet.ID)
		assert.NoError(t, err)

		_, err = repo.GetByID(context.Background(), snippet.ID)
		assert.ErrorIs(t, err, errors.ErrNotFound)
	})
}
