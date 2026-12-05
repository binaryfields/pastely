import type { ReactNode } from "react";
import { loadDraft } from "@/features/snippets";

export function AuthShell({
  title,
  subtitle,
  notice,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  /** Why this page appeared (PRD A-10). */
  notice?: string | null;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <main className="flex flex-1 items-start justify-center px-4 py-16">
      <div className="border-border bg-card w-full max-w-[420px] rounded-2xl border p-8">
        {notice && (
          <p
            role="status"
            className="bg-muted text-muted-foreground mb-5 rounded-[10px] px-3.5 py-2.5 text-sm"
          >
            {notice}
          </p>
        )}
        <h1 className="text-[28px] leading-9 font-semibold tracking-tight">{title}</h1>
        <p className="text-muted-foreground mt-1 mb-7">{subtitle}</p>
        {children}
        <p className="text-muted-foreground mt-6 text-sm">{footer}</p>
      </div>
    </main>
  );
}

/** The context notice for the auth pages (PRD A-10). */
export function authNotice(next: string | undefined, reason: "expired" | undefined): string | null {
  const toNew = next?.startsWith("/new") ?? false;
  if (reason === "expired") {
    return toNew
      ? "Your session has expired. Sign in to publish; your draft is kept."
      : "Your session has expired. Sign in to continue.";
  }
  if (toNew) return loadDraft() ? "Sign in to publish. Your draft is kept." : "Sign in to publish a snippet.";
  return null;
}
