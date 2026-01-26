package snippet

import "context"

type ListParams struct {
	Username  string
	Limit     int32
	Offset    int32
	SortBy    string
	SortOrder string
}

type Repository interface {
	Create(ctx context.Context, s *Snippet) (*Snippet, error)
	ByID(ctx context.Context, id string) (*Snippet, error)
	ByIDWithAuthor(ctx context.Context, id string) (*SnippetWithAuthor, error)
	List(ctx context.Context, params ListParams) ([]*SnippetWithAuthor, error)
	Count(ctx context.Context, username string) (int64, error)
	CountByUser(ctx context.Context, userID int64) (int64, error)
	Delete(ctx context.Context, id string) error
	DeleteExpired(ctx context.Context) (int64, error)
	IncrementViews(ctx context.Context, id string) error

	CountLikes(ctx context.Context, id string) (int64, error)
	HasLiked(ctx context.Context, id string, userID int64) (bool, error)
	Like(ctx context.Context, id string, userID int64) error
	Unlike(ctx context.Context, id string, userID int64) error
}
