import { Link, useRouter, useSearch } from "@tanstack/react-router";
import { RegisterForm } from "@/features/auth";
import { useBreadcrumbs } from "@/shared/hooks/use-breadcrumbs";
import { useDocumentTitle } from "@/shared/hooks/use-document-title";
import { safeNext } from "@/shared/lib/redirect";
import { AuthShell } from "../login/auth-shell";

export function RegisterPage() {
  const { next } = useSearch({ from: "/register" });
  const router = useRouter();
  useDocumentTitle("Create account");
  useBreadcrumbs([{ label: "create account" }]);

  return (
    <AuthShell
      title="Create account"
      subtitle="It takes ten seconds. No email confirmation."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" search={{ next }}>
            Sign in
          </Link>
        </>
      }
    >
      <RegisterForm onSuccess={() => router.history.replace(safeNext(next))} />
    </AuthShell>
  );
}
