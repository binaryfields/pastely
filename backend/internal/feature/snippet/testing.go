package snippet

import (
	"fmt"
	"time"

	"pastely/internal/platform/database/sqlc"
)

func CreateTestSnippet(id string, title string, content string, userID int64) *sqlc.Snippet {
	now := time.Now()
	return &sqlc.Snippet{
		ID:        id,
		Title:     title,
		Content:   content,
		UserID:    userID,
		CreatedAt: now,
		ExpiresAt: now.Add(24 * time.Hour),
	}
}

func CreateTestSnippets(count int) []*sqlc.Snippet {
	snippets := make([]*sqlc.Snippet, count)
	for i := range count {
		snippets[i] = CreateTestSnippet(
			fmt.Sprintf("test-id-%d", i),
			fmt.Sprintf("Test Title %d", i),
			fmt.Sprintf("Test Content %d", i),
			int64(i%3),
		)
	}
	return snippets
}
