package main

import (
	"context"
	"errors"

	"pastely/internal/snippet"
	"pastely/internal/web"
)

// webSnippets adapts the snippet feature to the web slice's SnippetSource, so web never imports
// snippet (backend ARCHITECTURE.md, cross-feature dependencies).
type webSnippets struct {
	service *snippet.Service
}

var _ web.SnippetSource = webSnippets{}

func (a webSnippets) Snippet(ctx context.Context, id string, countView bool) (*web.Snippet, error) {
	get := a.service.GetSnippetWithoutView
	if countView {
		get = a.service.GetSnippet
	}

	detail, err := get(ctx, id)
	if errors.Is(err, snippet.ErrNotFound) {
		return nil, web.ErrNotFound
	}
	if err != nil {
		return nil, err
	}

	view := detail.View
	return &web.Snippet{
		ID:        view.ID,
		Username:  view.Username,
		Title:     view.Title,
		Content:   view.Content,
		Language:  view.Language,
		Size:      view.Size,
		Views:     view.Views,
		Likes:     detail.Likes,
		CreatedAt: view.CreatedAt,
	}, nil
}
