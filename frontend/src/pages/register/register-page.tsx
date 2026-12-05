import { Link, useRouter, useSearch } from "@tanstack/react-router";
import { useState } from "react";
import { RegisterForm } from "@/features/auth";
import { useBreadcrumbs } from "@/shared/hooks/use-breadcrumbs";
import { useDocumentTitle } from "@/shared/hooks/use-document-title";
import { safeNext } from "@/shared/lib/redirect";
import { AuthShell, authNotice } from "../login/auth-shell";

export function RegisterPage() {
  const { next, reason } = useSearch({ from: "/register" });
  const router = useRouter();
  const [notice] = useState(() => authNotice(next, reason));
  useDocumentTitle("Create account");
  useBreadcrumbs([{ label: "create account" }]);

  return (
    <AuthShell
      title="Create account"
      subtitle="It takes ten seconds. No email confirmation."
      notice={notice}
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" search={{ next }}>
            Sign in
          </Link>
        </>
      }
    >
      <RegisterForm
        onSuccess={() => router.history.replace(safeNext(next))}
        signInLink={(email) => (
          <Link to="/login" search={{ next }} state={{ email }}>
            Sign in instead
          </Link>
        )}
      />
    </AuthShell>
  );
}
