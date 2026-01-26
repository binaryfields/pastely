package snippettest

import (
	"fmt"
	"time"

	"pastely/internal/snippet"
)

func New(id, title, content string, userID int64) *snippet.Snippet {
	now := time.Now()
	return &snippet.Snippet{
		ID:        id,
		Title:     title,
		Content:   content,
		UserID:    userID,
		ExpiresAt: now.Add(24 * time.Hour),
	}
}

func NewMany(count int) []*snippet.Snippet {
	snippets := make([]*snippet.Snippet, count)
	for i := range count {
		snippets[i] = New(
			fmt.Sprintf("test-id-%d", i),
			fmt.Sprintf("Test Title %d", i),
			fmt.Sprintf("Test Content %d", i),
			int64(i%3),
		)
	}
	return snippets
}
