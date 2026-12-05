import { type KeyboardEvent, useRef } from "react";
import { cn } from "@/shared/lib/utils";
import { Textarea } from "@/shared/ui/textarea";

const INDENT = "  ";

type CodeTextareaProps = React.ComponentProps<typeof Textarea>;

/**
 * A monospace textarea where Tab indents (PRD C-4). Pressing Escape first lets the next Tab move
 * focus out of the field, so keyboard users are never trapped (WCAG 2.1.2).
 */
export function CodeTextarea({ className, onKeyDown, ...props }: CodeTextareaProps) {
  const escaped = useRef(false);

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    if (event.key === "Escape") {
      escaped.current = true;
      return;
    }
    if (event.key !== "Tab" || escaped.current || event.metaKey || event.ctrlKey || event.altKey) {
      escaped.current = false;
      return;
    }
    event.preventDefault();
    const target = event.currentTarget;
    const { selectionStart, selectionEnd, value } = target;
    const lineStart = value.lastIndexOf("\n", selectionStart - 1) + 1;

    if (event.shiftKey) {
      if (value.startsWith(INDENT, lineStart)) {
        target.setRangeText("", lineStart, lineStart + INDENT.length, "preserve");
      }
    } else if (selectionStart === selectionEnd) {
      target.setRangeText(INDENT, selectionStart, selectionEnd, "end");
    } else {
      const block = value.slice(lineStart, selectionEnd);
      const indented = block.replace(/^/gm, INDENT);
      target.setRangeText(indented, lineStart, selectionEnd, "select");
    }
    // Notify React Hook Form of the programmatic change.
    target.dispatchEvent(new Event("input", { bubbles: true }));
  }

  return (
    <Textarea
      spellCheck={false}
      autoCapitalize="off"
      autoCorrect="off"
      className={cn("bg-code min-h-[360px] resize-y font-mono text-[14px] leading-6", className)}
      onKeyDown={handleKeyDown}
      {...props}
    />
  );
}
