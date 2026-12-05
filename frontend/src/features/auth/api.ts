import { apiRequest } from "@/shared/api/client";
import { parseAuthResponse } from "@/shared/api/wire";
import { sessionStore } from "@/shared/session/store";
import type { LoginValues, RegisterValues } from "./schemas";

export async function login(values: LoginValues): Promise<void> {
  const data = await apiRequest("/v1/auth/login", { method: "POST", body: values, auth: "none" });
  const { user, token } = parseAuthResponse(data);
  sessionStore.signIn(user, token);
}

export async function register(values: RegisterValues): Promise<void> {
  const data = await apiRequest("/v1/auth/register", { method: "POST", body: values, auth: "none" });
  const { user, token } = parseAuthResponse(data);
  sessionStore.signIn(user, token);
}

export function signOut(): void {
  sessionStore.signOut();
}
