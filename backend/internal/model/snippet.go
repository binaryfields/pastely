package model

import (
	ierr "pastely/internal/errors"
	"time"
)

type SnippetID string

type Snippet struct {
	ID        SnippetID `json:"id"`
	Title     string    `json:"title"`
	Content   string    `json:"content"`
	UserID    uint      `json:"user_id"`
	ExpiresAt time.Time `json:"expires_at"`
	CreatedAt time.Time `json:"created_at"`
}

func (s *Snippet) Copy() *Snippet {
	return &Snippet{
		ID:        s.ID,
		Title:     s.Title,
		Content:   s.Content,
		UserID:    s.UserID,
		ExpiresAt: s.ExpiresAt,
		CreatedAt: s.CreatedAt,
	}
}

func (s *Snippet) Validate() error {
	if s.ID == "" {
		return ierr.ErrValidation
	}
	if s.Title == "" {
		return ierr.ErrValidation
	}
	if s.Content == "" {
		return ierr.ErrValidation
	}
	if s.CreatedAt.IsZero() {
		return ierr.ErrValidation
	}
	if s.ExpiresAt.IsZero() {
		return ierr.ErrValidation
	}
	return nil
}
