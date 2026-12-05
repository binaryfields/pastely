import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Moon, Sun } from "lucide-react";
import { signOut } from "@/features/auth";
import { AuthorAvatar } from "@/features/snippets";
import type { Session } from "@/shared/session/store";
import { setThemePreference, useThemeMode } from "@/shared/theme/theme";
import { Button } from "@/shared/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";

const PROTECTED = ["/new"];

export function UserMenu({ session, compact = false }: { session: Session; compact?: boolean }) {
  const theme = useThemeMode();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {compact ? (
          <Button variant="ghost" size="icon" aria-label={`Account menu for @${session.user.username}`}>
            <AuthorAvatar username={session.user.username} />
          </Button>
        ) : (
          <Button variant="ghost" className="px-2 font-normal">
            @{session.user.username}
          </Button>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-52">
        <DropdownMenuLabel className="text-muted-foreground font-normal">
          {session.user.email}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild className="min-h-10">
          <Link to="/u/$username" params={{ username: session.user.username }}>
            My snippets
          </Link>
        </DropdownMenuItem>
        {compact && (
          <DropdownMenuItem
            className="min-h-11"
            onSelect={() => setThemePreference(theme === "dark" ? "light" : "dark")}
          >
            {theme === "dark" ? <Sun /> : <Moon />}
            Switch to {theme === "dark" ? "light" : "dark"} theme
          </DropdownMenuItem>
        )}
        <DropdownMenuItem
          className="min-h-10"
          onSelect={() => {
            signOut();
            if (PROTECTED.includes(pathname)) void navigate({ to: "/" });
          }}
        >
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
