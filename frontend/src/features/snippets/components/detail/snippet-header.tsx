import { Link } from "@tanstack/react-router";
import { useId } from "react";
import type { Language } from "@/shared/lib/languages";
import { Switch } from "@/shared/ui/switch";
import type { SnippetDetail } from "../../model";

interface SnippetHeaderProps {
  snippet: SnippetDetail;
  language: Language;
  wrap: boolean;
  onWrapChange: (wrap: boolean) => void;
  likeControl: React.ReactNode;
}

export function SnippetHeader({ snippet, language, wrap, onWrapChange, likeControl }: SnippetHeaderProps) {
  const wrapId = useId();
  return (
    <header>
      <h1 className="text-[40px] leading-[48px] font-semibold tracking-[-0.025em] max-sm:text-[30px] max-sm:leading-9">
        {snippet.title}
      </h1>
      <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-3">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <span className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="size-2.5 rounded-full"
              style={{ background: language.color }}
            />
            {language.label}
          </span>
          <span className="text-muted-foreground">
            by{" "}
            <Link to="/u/$username" params={{ username: snippet.username }} className="text-foreground">
              @{snippet.username}
            </Link>
          </span>
          <span className="font-mono text-sm text-[#8F8F8F]">{snippet.id}</span>
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-x-5 gap-y-3">
          <div className="text-muted-foreground flex min-h-11 items-center gap-3">
            <label htmlFor={wrapId}>Wrap lines</label>
            <Switch id={wrapId} checked={wrap} onCheckedChange={onWrapChange} />
          </div>
          {likeControl}
        </div>
      </div>
    </header>
  );
}
