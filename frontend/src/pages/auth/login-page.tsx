import { Link, useRouter, useRouterState, useSearch } from "@tanstack/react-router";
import { useState } from "react";
import { LoginForm } from "@/features/auth";
import { useBreadcrumbs } from "@/shared/hooks/use-breadcrumbs";
import { useDocumentTitle } from "@/shared/hooks/use-document-title";
import { safeNext } from "@/shared/lib/redirect";
import { AuthShell, authNotice } from "./auth-shell";

export function LoginPage() {
  const { next, reason } = useSearch({ from: "/login" });
  const email = useRouterState({ select: (state) => state.location.state.email });
  const router = useRouter();
  const [notice] = useState(() => authNotice(next, reason));
  useDocumentTitle("Sign in");
  useBreadcrumbs([{ label: "sign in" }]);

  return (
    <AuthShell
      title="Sign in"
      subtitle="Publish snippets, like the ones you find useful."
      notice={notice}
      footer={
        <>
          New to Pastely?{" "}
          <Link to="/register" search={{ next }}>
            Create an account
          </Link>
        </>
      }
    >
      <LoginForm defaultEmail={email} onSuccess={() => router.history.replace(safeNext(next))} />
    </AuthShell>
  );
}
