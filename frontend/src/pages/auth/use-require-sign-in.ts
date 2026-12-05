import { useNavigate, useRouterState } from "@tanstack/react-router";

/**
 * Sends the reader to sign-in and back to exactly where they were, search params included
 * (PRD A-8, A-10). `reason: "expired"` explains that the session ended.
 */
export function useRequireSignIn() {
  const navigate = useNavigate();
  const href = useRouterState({ select: (state) => state.location.href });
  return (reason?: "expired") => void navigate({ to: "/login", search: { next: href, reason } });
}
