import type { ReactNode } from "react";

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <main className="flex flex-1 items-start justify-center px-4 py-16">
      <div className="border-border bg-card w-full max-w-[420px] rounded-2xl border p-8">
        <h1 className="text-[28px] leading-9 font-semibold tracking-tight">{title}</h1>
        <p className="text-muted-foreground mt-1 mb-7">{subtitle}</p>
        {children}
        <p className="text-muted-foreground mt-6 text-sm">{footer}</p>
      </div>
    </main>
  );
}
