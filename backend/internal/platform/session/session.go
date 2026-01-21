package session

import "context"

type contextKey string

const (
	sessionKey contextKey = "session"
)

type Session struct {
	UserID int64
	Username string
}

func GetSession(ctx context.Context) (*Session, bool) {
	session, ok := ctx.Value(sessionKey).(*Session)
	return session, ok
}

func SetSession(ctx context.Context, session *Session) context.Context {
	return context.WithValue(ctx, sessionKey, session)
}
