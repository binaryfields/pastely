import { Link } from "@tanstack/react-router";
import { useDocumentTitle } from "@/shared/hooks/use-document-title";
import { Button } from "@/shared/ui/button";

export function NotFoundPage() {
  useDocumentTitle("Not found");
  return (
    <main className="mx-auto flex max-w-lg flex-1 flex-col items-start justify-center gap-4 px-6 py-16">
      <p className="text-muted-foreground font-mono">404</p>
      <h1 className="text-3xl font-semibold tracking-tight">This page doesn't exist</h1>
      <Button asChild>
        <Link to="/">Explore snippets</Link>
      </Button>
    </main>
  );
}
