package handler

import (
	"net/http"
	"pastely/internal/handler/dto"
	"pastely/internal/httpx"
	"pastely/internal/service"
)

type AuthHandler struct {
	authService *service.AuthService
}

func NewAuthHandler(authService *service.AuthService) *AuthHandler {
	return &AuthHandler{
		authService: authService,
	}
}

func (h *AuthHandler) Login(w http.ResponseWriter, r *http.Request) {
	var req dto.LoginRequest
	if err := httpx.ParseJson(r, &req); err != nil {
		httpx.Error(r.Context(), w, err)
		return
	}

	user, tokens, err := h.authService.Login(r.Context(), req.Email, req.Password)
	if err != nil {
		httpx.Error(r.Context(), w, err)
		return
	}

	response := dto.ToAuthResponse(user, tokens)
	httpx.Json(w, http.StatusOK, response)
}

func (h *AuthHandler) Register(w http.ResponseWriter, r *http.Request) {
	var req dto.RegisterRequest
	if err := httpx.ParseJson(r, &req); err != nil {
		httpx.Error(r.Context(), w, err)
		return
	}

	user, tokens, err := h.authService.Register(r.Context(), req.Email, req.Password, req.Name)
	if err != nil {
		httpx.Error(r.Context(), w, err)
		return
	}

	response := dto.ToAuthResponse(user, tokens)
	httpx.Json(w, http.StatusOK, response)
}

func (h *AuthHandler) RefreshToken(w http.ResponseWriter, r *http.Request) {
	var req dto.RefreshTokenRequest
	if err := httpx.ParseJson(r, &req); err != nil {
		httpx.Error(r.Context(), w, err)
		return
	}

	tokens, err := h.authService.RefreshToken(r.Context(), req.RefreshToken)
	if err != nil {
		httpx.Error(r.Context(), w, err)
		return
	}

	httpx.Json(w, http.StatusOK, tokens)
}
