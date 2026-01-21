package httpx

import (
	"net/http"
	"slices"
	"strconv"
)

type SortParams struct {
	SortBy    string
	SortOrder string
}

func ParseSort(r *http.Request, allowedColumns []string, defaultSort, defaultOrder string) SortParams {
	sortBy := r.URL.Query().Get("sort_by")
	sortOrder := r.URL.Query().Get("sort_order")

	if !slices.Contains(allowedColumns, sortBy) {
		sortBy = defaultSort
	}

	if sortOrder != "asc" && sortOrder != "desc" {
		sortOrder = defaultOrder
	}

	return SortParams{SortBy: sortBy, SortOrder: sortOrder}
}

func ParseIntQuery(r *http.Request, key string, defaultValue int) int {
	valueStr := r.URL.Query().Get(key)
	if valueStr == "" {
		return defaultValue
	}
	value, err := strconv.Atoi(valueStr)
	if err != nil {
		return defaultValue
	}
	return value
}

func ClampPagination(page, pageSize, maxPageSize int) (int, int) {
	if page < 1 {
		page = 1
	}
	if pageSize < 1 {
		pageSize = 1
	}
	if pageSize > maxPageSize {
		pageSize = maxPageSize
	}
	return page, pageSize
}

func ParsePagination(r *http.Request, maxPageSize int) (page, pageSize int) {
	page = ParseIntQuery(r, "page", 1)
	pageSize = ParseIntQuery(r, "page_size", 20)
	page, pageSize = ClampPagination(page, pageSize, maxPageSize)
	return page, pageSize
}
