package httpx

import (
	"encoding/json"
	"net/http"
)

func Json(w http.ResponseWriter, status int, data any) {
	w.Header().Set(ContentType, JsonContentType)
	w.WriteHeader(status)
	if data != nil {
		json.NewEncoder(w).Encode(data)
	}
}

func NoContent(w http.ResponseWriter, status int) {
	w.WriteHeader(status)
}
