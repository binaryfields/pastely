import { createContext, useContext } from "react";
import { useMutation } from "@tanstack/react-query";
import type { LoginRequest, RegisterRequest, User } from "./api";

export interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (data: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | null>(null);

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

export function useLogin() {
  const { login } = useAuth();

  return useMutation({
    mutationFn: login,
    meta: {
      successMessage: "Welcome back!",
      errorMessage: "Failed to log in",
    },
  });
}

export function useRegister() {
  const { register } = useAuth();

  return useMutation({
    mutationFn: register,
    meta: {
      successMessage: "Account created!",
      errorMessage: "Failed to create account",
    },
  });
}
