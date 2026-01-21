package id

import (
	gonanoid "github.com/matoous/go-nanoid/v2"
)

type Generator interface {
	Generate() (string, error)
}

type NanoIDGenerator struct{}

func NewNanoIDGenerator() *NanoIDGenerator {
	return &NanoIDGenerator{}
}

func (g *NanoIDGenerator) Generate() (string, error) {
	return gonanoid.New()
}

type MockGenerator struct {
	ID  string
	Err error
}

func (m *MockGenerator) Generate() (string, error) {
	return m.ID, m.Err
}
