package httpx

import (
	"encoding/json"
	"net/http"

	"github.com/go-playground/validator/v10"

	"pastely/internal/platform/apperr"
)

var validate = validator.New()

func ParseJson(r *http.Request, v any) error {
	if err := json.NewDecoder(r.Body).Decode(v); err != nil {
		return apperr.Wrap(apperr.Invalid, "invalid request body", err)
	}

	if err := validate.Struct(v); err != nil {
		return apperr.Wrap(apperr.Invalid, "invalid request body", err)
	}

	return nil
}
