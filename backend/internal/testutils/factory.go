package testutils

import (
	"fmt"
	"pastely/internal/db"
	"time"
)

func CreateTestSnippet(id string, title string, content string, userID int64) *db.Snippet {
	now := time.Now()
	return &db.Snippet{
		ID:        id,
		Title:     title,
		Content:   content,
		UserID:    userID,
		CreatedAt: now,
		ExpiresAt: now.Add(24 * time.Hour),
	}
}

func CreateTestSnippets(count int) []*db.Snippet {
	snippets := make([]*db.Snippet, count)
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
