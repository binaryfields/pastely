import { Link } from "react-router-dom";
import { Home } from "lucide-react";
import { Button } from "@/shared/ui/button";

export function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center justify-center gap-5 py-24 text-center">
      <p className="font-mono text-6xl font-bold text-primary">404</p>
      <div>
        <h1 className="font-display text-xl font-semibold tracking-tight">
          Page not found
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          This page slipped through the clipboard. Let's get you back.
        </p>
      </div>
      <div className="flex gap-2">
        <Button asChild>
          <Link to="/">
            <Home className="size-4" />
            Back to home
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/create">New snippet</Link>
        </Button>
      </div>
    </div>
  );
}
