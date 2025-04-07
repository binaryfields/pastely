package auth

import "context"

type contextKey string

const (
	SessionKey contextKey = "session"
)

type Session struct {
	UserID int64
	Email  string
}

func GetSession(ctx context.Context) (*Session, bool) {
	session, ok := ctx.Value(SessionKey).(*Session)
	return session, ok
}

func SetSession(ctx context.Context, session *Session) context.Context {
	return context.WithValue(ctx, SessionKey, session)
}
