import { Link, useRouter, useSearch } from "@tanstack/react-router";
import { LoginForm } from "@/features/auth";
import { useBreadcrumbs } from "@/shared/hooks/use-breadcrumbs";
import { useDocumentTitle } from "@/shared/hooks/use-document-title";
import { safeNext } from "@/shared/lib/redirect";
import { AuthShell } from "./auth-shell";

export function LoginPage() {
  const { next } = useSearch({ from: "/login" });
  const router = useRouter();
  useDocumentTitle("Sign in");
  useBreadcrumbs([{ label: "sign in" }]);

  return (
    <AuthShell
      title="Sign in"
      subtitle="Publish snippets, like the ones you find useful."
      footer={
        <>
          New to Pastely?{" "}
          <Link to="/register" search={{ next }}>
            Create an account
          </Link>
        </>
      }
    >
      <LoginForm onSuccess={() => router.history.replace(safeNext(next))} />
    </AuthShell>
  );
}
