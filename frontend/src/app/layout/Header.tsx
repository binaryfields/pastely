import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { UserMenu } from "@/features/auth/components/UserMenu";
import { useAuth } from "@/features/auth/hooks";
import { ThemeToggle } from "./ThemeToggle";

export function Header() {
  const { isAuthenticated } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md">
      <div className="container mx-auto flex h-15 items-center justify-between gap-4 px-4">
        <Link
          to="/"
          className="group flex items-center gap-2.5 rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40"
        >
          <span className="grid size-8 place-items-center rounded-lg bg-primary font-mono text-sm font-bold text-primary-foreground shadow-sm transition-transform group-hover:-rotate-3">
            {"{ }"}
          </span>
          <span className="font-display text-lg font-bold tracking-tight">
            Pastely
          </span>
        </Link>

        <nav className="flex items-center gap-1.5">
          <ThemeToggle />

          {isAuthenticated ? (
            <>
              <Button asChild size="sm" className="ml-1">
                <Link to="/create">
                  <Plus className="size-4" />
                  <span className="hidden sm:inline">New snippet</span>
                  <span className="sm:hidden">New</span>
                </Link>
              </Button>
              <UserMenu />
            </>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link to="/login">Log in</Link>
              </Button>
              <Button asChild size="sm">
                <Link to="/register">Sign up</Link>
              </Button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
