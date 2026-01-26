package page

import "slices"

type Params struct {
	Page     int
	PageSize int
}

func (p Params) Normalize(defaultSize, maxSize int) Params {
	if p.Page < 1 {
		p.Page = 1
	}
	if p.PageSize <= 0 {
		p.PageSize = defaultSize
	}
	if p.PageSize > maxSize {
		p.PageSize = maxSize
	}
	return p
}

func (p Params) Limit() int32 { return int32(p.PageSize) }

func (p Params) Offset() int32 { return int32((p.Page - 1) * p.PageSize) }

type Sort struct {
	Field string
	Desc  bool
}

func (s Sort) Normalize(allowed []string, defaultField string) Sort {
	if !slices.Contains(allowed, s.Field) {
		s.Field = defaultField
	}
	return s
}

func (s Sort) Order() string {
	if s.Desc {
		return "desc"
	}
	return "asc"
}

type Page[T any] struct {
	Items  []T
	Total  int64
	Params Params
}

func Map[T, U any](p Page[T], f func(T) U) Page[U] {
	items := make([]U, len(p.Items))
	for i, it := range p.Items {
		items[i] = f(it)
	}
	return Page[U]{Items: items, Total: p.Total, Params: p.Params}
}
