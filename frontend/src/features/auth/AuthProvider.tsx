import { useCallback, useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { apiClient } from "@/shared/api/client";
import {
  login as apiLogin,
  register as apiRegister,
  type AuthResponse,
  type LoginRequest,
  type RegisterRequest,
  type User,
} from "./api";
import { AuthContext } from "./hooks";
import {
  clearSession,
  getRefreshToken,
  getStoredUser,
  setStoredUser,
  setTokens,
} from "@/shared/lib/storage";

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  // A stored user without a refresh token can never re-authenticate, so the
  // session only survives a reload when both are present.
  const [user, setUser] = useState<User | null>(() => {
    const storedUser = getStoredUser();
    return storedUser && getRefreshToken() ? storedUser : null;
  });

  const logout = useCallback(() => {
    clearSession();
    setUser(null);
  }, []);

  useEffect(() => {
    apiClient.setOnSessionExpired(() => {
      logout();
      toast.error("Session expired. Please log in again.", {
        id: "session-expired",
      });
    });
    return () => apiClient.setOnSessionExpired(null);
  }, [logout]);

  const applySession = useCallback((response: AuthResponse) => {
    setTokens(response.token.access_token, response.token.refresh_token);
    setStoredUser(response.user);
    setUser(response.user);
  }, []);

  const login = useCallback(
    async (data: LoginRequest) => applySession(await apiLogin(data)),
    [applySession],
  );

  const register = useCallback(
    async (data: RegisterRequest) => applySession(await apiRegister(data)),
    [applySession],
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
