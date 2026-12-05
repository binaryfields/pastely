import { Link } from "@tanstack/react-router";
import { ChevronLeft, Ellipsis, Share2 } from "lucide-react";
import { useCopy } from "@/shared/hooks/use-copy";
import { canonicalUrl, canShare, share } from "@/shared/lib/browser";
import type { Language } from "@/shared/lib/languages";
import { Button } from "@/shared/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";
import { downloadSnippet } from "../../actions";
import type { SnippetDetail } from "../../model";

interface SnippetToolbarProps {
  snippet: SnippetDetail;
  language: Language;
  onDuplicate: () => void;
  /** Present for the owner: opens the delete confirmation. */
  onDelete?: () => void;
}

/** The mobile snippet toolbar (PRD R-14): Back, author, Share, and a "more" menu. */
export function SnippetToolbar({ snippet, language, onDuplicate, onDelete }: SnippetToolbarProps) {
  const copy = useCopy();
  const url = canonicalUrl();
  return (
    <div className="border-hairline-soft -mx-4 flex min-h-14 items-center gap-1 border-b pr-2 pl-1">
      <Button asChild variant="ghost" size="icon" aria-label="Back to Explore">
        <Link to="/">
          <ChevronLeft className="size-5" />
        </Link>
      </Button>
      <Link
        to="/u/$username"
        params={{ username: snippet.username }}
        className="text-muted-foreground min-w-0 flex-1 truncate no-underline"
      >
        @{snippet.username}
      </Link>
      <Button
        variant="ghost"
        size="icon"
        aria-label={canShare() ? "Share" : "Copy link"}
        onClick={() => (canShare() ? void share(snippet.title, url) : copy(url, "Link copied"))}
      >
        <Share2 className="size-5" />
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" aria-label="More actions">
            <Ellipsis className="size-5" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-48">
          <DropdownMenuItem className="min-h-11" onSelect={() => copy(url, "Link copied")}>
            Copy link
          </DropdownMenuItem>
          <DropdownMenuItem className="min-h-11" onSelect={() => downloadSnippet(snippet, language)}>
            Download
          </DropdownMenuItem>
          <DropdownMenuItem className="min-h-11" onSelect={onDuplicate}>
            Duplicate
          </DropdownMenuItem>
          {onDelete && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" className="min-h-11" onSelect={onDelete}>
                Delete
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
