package snippet

import (
	"time"

	"pastely/internal/platform/page"
)

// --- Handler DTOs ---

type CreateSnippetRequest struct {
	Title     string `json:"title" validate:"required,min=1,max=100"`
	Content   string `json:"content" validate:"required,min=1,max=65536"`
	ExpiresAt int    `json:"expires_at" validate:"required,gt=0,lte=365"`
	Language  string `json:"language" validate:"max=50"`
}

type LikeResponse struct {
	Liked bool `json:"liked"`
}

type LikeStateResponse struct {
	Liked bool  `json:"liked"`
	Likes int64 `json:"likes"`
}

type SnippetResponse struct {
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

type SnippetPageResponse struct {
	Items      []SnippetResponse `json:"items"`
	TotalCount int64             `json:"total_count"`
	Page       int               `json:"page"`
	PageSize   int               `json:"page_size"`
}

// --- Mappers ---

func toCreateSnippetInput(req CreateSnippetRequest) CreateSnippetInput {
	return CreateSnippetInput{
		Title:     req.Title,
		Content:   req.Content,
		ExpiresAt: req.ExpiresAt,
		Language:  req.Language,
	}
}

func toLikeResponse(liked bool) LikeResponse {
	return LikeResponse{Liked: liked}
}

func toLikeStateResponse(state *LikeState) LikeStateResponse {
	return LikeStateResponse{Liked: state.Liked, Likes: state.Likes}
}

func toSnippetPageResponse(p *page.Page[*SnippetWithAuthor]) SnippetPageResponse {
	dto := page.Map(*p, toSnippetResponse)
	return SnippetPageResponse{
		Items:      dto.Items,
		TotalCount: dto.Total,
		Page:       dto.Params.Page,
		PageSize:   dto.Params.PageSize,
	}
}

func toSnippetResponseFromDetail(d *SnippetDetail) *SnippetResponse {
	return &SnippetResponse{
		ID:        d.View.ID,
		Username:  d.View.Username,
		Title:     d.View.Title,
		Content:   d.View.Content,
		Language:  d.View.Language,
		Size:      d.View.Size,
		Views:     d.View.Views,
		Likes:     d.Likes,
		Liked:     d.Liked,
		CreatedAt: d.View.CreatedAt,
	}
}

func toSnippetResponse(s *SnippetWithAuthor) SnippetResponse {
	return SnippetResponse{
		ID:        s.ID,
		Username:  s.Username,
		Title:     s.Title,
		Content:   s.Content,
		Language:  s.Language,
		Views:     s.Views,
		Size:      s.Size,
		CreatedAt: s.CreatedAt,
	}
}
