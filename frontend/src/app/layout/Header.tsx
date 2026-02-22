import { Link } from "react-router-dom";
import { Code2, Plus } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { UserMenu } from "@/features/auth/components/UserMenu";
import { useAuth } from "@/features/auth/hooks";
import { ThemeToggle } from "./ThemeToggle";

export function Header() {
  const { isAuthenticated } = useAuth();

  return (
    <header className="border-b bg-background">
      <div className="container mx-auto flex h-14 items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 font-semibold">
          <Code2 className="size-5" />
          <span>Pastely</span>
        </Link>

        <nav className="flex items-center gap-2">
          <ThemeToggle />

          {isAuthenticated ? (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link to="/create">
                  <Plus className="size-4" />
                  New Snippet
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
