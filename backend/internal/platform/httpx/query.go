package httpx

import (
	"net/http"
	"strconv"

	"pastely/internal/platform/page"
)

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

func ParsePage(r *http.Request) (page.Params, page.Sort) {
	params := page.Params{
		Page:     ParseIntQuery(r, "page", 0),
		PageSize: ParseIntQuery(r, "page_size", 0),
	}
	sort := page.Sort{
		Field: r.URL.Query().Get("sort_by"),
		Desc:  r.URL.Query().Get("sort_order") != "asc",
	}
	return params, sort
}
