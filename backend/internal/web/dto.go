package web

import "time"

// --- Handler DTOs ---

// SnippetPayload is the snippet embedded in the page. It matches the API's snippet response
// exactly, so the client validates it with the same schema (PRD §7.9).
type SnippetPayload struct {
	ID        string    `json:"id"`
	Username  string    `json:"username"`
	Title     string    `json:"title"`
	Content   string    `json:"content"`
	Language  string    `json:"language"`
	Size      int32     `json:"size"`
	Views     int32     `json:"views"`
	Likes     int64     `json:"likes"`
	Liked     bool      `json:"liked"`
	CreatedAt time.Time `json:"created_at"`
}

// --- Mappers ---

// toSnippetPayload maps a snippet for embedding. The page is rendered anonymously, so Liked is
// always false; signed-in readers load their like state separately.
func toSnippetPayload(s *Snippet) SnippetPayload {
	return SnippetPayload{
		ID:        s.ID,
		Username:  s.Username,
		Title:     s.Title,
		Content:   s.Content,
		Language:  s.Language,
		Size:      s.Size,
		Views:     s.Views,
		Likes:     s.Likes,
		Liked:     false,
		CreatedAt: s.CreatedAt,
	}
}
