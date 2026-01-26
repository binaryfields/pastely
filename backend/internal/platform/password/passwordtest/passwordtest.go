package passwordtest

import (
	"golang.org/x/crypto/bcrypt"

	"pastely/internal/platform/password"
)

type Mock struct {
	HashFunc   func(password string) (string, error)
	VerifyFunc func(hashedPassword, password string) error
}

var _ password.Hasher = (*Mock)(nil)

func (m *Mock) Hash(password string) (string, error) {
	if m.HashFunc != nil {
		return m.HashFunc(password)
	}
	return "hashed_" + password, nil
}

func (m *Mock) Verify(hashedPassword, password string) error {
	if m.VerifyFunc != nil {
		return m.VerifyFunc(hashedPassword, password)
	}
	if hashedPassword == "hashed_"+password {
		return nil
	}
	return bcrypt.ErrMismatchedHashAndPassword
}
