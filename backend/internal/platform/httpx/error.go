package httpx

import (
	"net/http"

	"pastely/internal/platform/apperr"
)

func WriteErrorMsg(w http.ResponseWriter, status int, msg string) {
	Json(w, status, map[string]string{"error": msg})
}

func Error(w http.ResponseWriter, err error) {
	switch apperr.KindOf(err) {
	case apperr.NotFound:
		WriteErrorMsg(w, http.StatusNotFound, err.Error())
	case apperr.Invalid:
		WriteErrorMsg(w, http.StatusUnprocessableEntity, err.Error())
	case apperr.Conflict:
		WriteErrorMsg(w, http.StatusConflict, err.Error())
	case apperr.Unauthorized:
		WriteErrorMsg(w, http.StatusUnauthorized, err.Error())
	case apperr.Forbidden:
		WriteErrorMsg(w, http.StatusForbidden, err.Error())
	default:
		WriteErrorMsg(w, http.StatusInternalServerError, "internal error")
	}
}
