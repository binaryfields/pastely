package authctx

import (
	"context"
	"errors"
	"testing"
)

func TestFromContextAbsent(t *testing.T) {
	if _, ok := FromContext(context.Background()); ok {
		t.Fatal("an empty context must carry no principal")
	}
}

func TestRequireAnonymous(t *testing.T) {
	if _, err := Require(context.Background()); !errors.Is(err, ErrUnauthenticated) {
		t.Fatalf("Require on anonymous context = %v, want ErrUnauthenticated", err)
	}
}

func TestWithPrincipalRoundTrip(t *testing.T) {
	want := Principal{UserID: 42, Role: RoleUser}
	ctx := WithPrincipal(context.Background(), want)

	got, ok := FromContext(ctx)
	if !ok || got != want {
		t.Fatalf("FromContext = %+v, ok=%v; want %+v", got, ok, want)
	}

	if p, err := Require(ctx); err != nil || p != want {
		t.Fatalf("Require = %+v, %v; want %+v, nil", p, err, want)
	}
}

func TestRequireAdmin(t *testing.T) {
	userCtx := WithPrincipal(context.Background(), Principal{UserID: 1, Role: RoleUser})
	if _, err := RequireAdmin(userCtx); !errors.Is(err, ErrAdminOnly) {
		t.Fatalf("RequireAdmin(user) = %v, want ErrAdminOnly", err)
	}

	adminCtx := WithPrincipal(context.Background(), Principal{UserID: 2, Role: RoleAdmin})
	if p, err := RequireAdmin(adminCtx); err != nil || !p.IsAdmin() {
		t.Fatalf("RequireAdmin(admin) = %+v, %v; want admin, nil", p, err)
	}
}
