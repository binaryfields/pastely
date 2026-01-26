package idtest

import "pastely/internal/platform/id"

type Mock struct {
	ID  string
	Err error
}

var _ id.Generator = (*Mock)(nil)

func (m *Mock) Generate() (string, error) {
	return m.ID, m.Err
}
