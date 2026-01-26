package clocktest

import (
	"sync"
	"time"

	"pastely/internal/platform/clock"
)

type Mock struct {
	mu      sync.RWMutex
	current time.Time
}

var _ clock.Clock = (*Mock)(nil)

func NewMock(t time.Time) *Mock {
	return &Mock{current: t}
}

func (c *Mock) Now() time.Time {
	c.mu.RLock()
	defer c.mu.RUnlock()
	return c.current
}

func (c *Mock) Set(t time.Time) {
	c.mu.Lock()
	defer c.mu.Unlock()
	c.current = t
}

func (c *Mock) Add(d time.Duration) {
	c.mu.Lock()
	defer c.mu.Unlock()
	c.current = c.current.Add(d)
}
