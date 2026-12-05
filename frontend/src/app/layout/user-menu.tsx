import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { signOut } from "@/features/auth";
import type { Session } from "@/shared/session/store";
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

export function UserMenu({ session }: { session: Session }) {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="px-2 font-normal">
          @{session.user.username}
        </Button>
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
