package auth

import (
	"net/http"

	"pastely/internal/platform/httpx"
)

type Handler struct {
	service *Service
}

func NewHandler(service *Service) *Handler {
	return &Handler{
		service: service,
	}
}

func (h *Handler) Login(w http.ResponseWriter, r *http.Request) {
	var req LoginRequest
	if err := httpx.ParseJson(r, &req); err != nil {
		httpx.Error(r.Context(), w, err)
		return
	}

	user, tokens, err := h.service.Login(r.Context(), req.Email, req.Password)
	if err != nil {
		httpx.Error(r.Context(), w, err)
		return
	}

	response := ToAuthResponse(user, tokens)
	httpx.Json(w, http.StatusOK, response)
}

func (h *Handler) Register(w http.ResponseWriter, r *http.Request) {
	var req RegisterRequest
	if err := httpx.ParseJson(r, &req); err != nil {
		httpx.Error(r.Context(), w, err)
		return
	}

	user, tokens, err := h.service.Register(r.Context(), req.Email, req.Password, req.Name)
	if err != nil {
		httpx.Error(r.Context(), w, err)
		return
	}

	response := ToAuthResponse(user, tokens)
	httpx.Json(w, http.StatusOK, response)
}

func (h *Handler) RefreshToken(w http.ResponseWriter, r *http.Request) {
	var req RefreshTokenRequest
	if err := httpx.ParseJson(r, &req); err != nil {
		httpx.Error(r.Context(), w, err)
		return
	}

	tokens, err := h.service.RefreshToken(r.Context(), req.RefreshToken)
	if err != nil {
		httpx.Error(r.Context(), w, err)
		return
	}

	httpx.Json(w, http.StatusOK, tokens)
}
