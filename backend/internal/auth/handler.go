package auth

import (
	"net/http"

	"pastely/internal/platform/database"
	"pastely/internal/platform/httpx"
	"pastely/internal/platform/security"
)

type Handler struct {
	service *Service
}

func NewHandler(service *Service) *Handler {
	return &Handler{
		service: service,
	}
}

func RegisterRoutes(mux *http.ServeMux, h *Handler) {
	mux.HandleFunc("POST /v1/auth/login", h.Login)
	mux.HandleFunc("POST /v1/auth/register", h.Register)
	mux.HandleFunc("POST /v1/auth/refresh", h.RefreshToken)
}

func (h *Handler) Login(w http.ResponseWriter, r *http.Request) {
	var req LoginRequest
	if err := httpx.ParseJson(r, &req); err != nil {
		httpx.Error(r.Context(), w, http.StatusBadRequest, "invalid_request", "invalid JSON payload")
		return
	}

	user, tokens, err := h.service.Login(r.Context(), req.Email, req.Password)
	if err != nil {
		httpx.HandleError(w, r, err)
		return
	}

	response := toAuthResponse(user, tokens)
	httpx.Json(w, http.StatusOK, response)
}

func (h *Handler) Register(w http.ResponseWriter, r *http.Request) {
	var req RegisterRequest
	if err := httpx.ParseJson(r, &req); err != nil {
		httpx.Error(r.Context(), w, http.StatusBadRequest, "invalid_request", "invalid JSON payload")
		return
	}

	user, tokens, err := h.service.Register(r.Context(), req.Email, req.Password, req.Username)
	if err != nil {
		httpx.HandleError(w, r, err)
		return
	}

	response := toAuthResponse(user, tokens)
	httpx.Json(w, http.StatusOK, response)
}

func (h *Handler) RefreshToken(w http.ResponseWriter, r *http.Request) {
	var req RefreshTokenRequest
	if err := httpx.ParseJson(r, &req); err != nil {
		httpx.Error(r.Context(), w, http.StatusBadRequest, "invalid_request", "invalid JSON payload")
		return
	}

	tokens, err := h.service.RefreshToken(r.Context(), req.RefreshToken)
	if err != nil {
		httpx.HandleError(w, r, err)
		return
	}

	httpx.Json(w, http.StatusOK, tokens)
}

func toAuthResponse(user *database.User, tokens *security.Tokens) *AuthResponse {
	return &AuthResponse{
		User:   *toUserResponse(user),
		Tokens: *tokens,
	}
}

func toUserResponse(user *database.User) *UserResponse {
	return &UserResponse{
		ID:    user.ID,
		Email: user.Email,
		Username: user.Username,
	}
}
