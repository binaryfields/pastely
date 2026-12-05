import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";

interface PaginationProps {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  /** Labels for the back and forward buttons, such as Newer / Older for a newest-first list. */
  labels?: readonly [back: string, forward: string];
  className?: string;
}

/** Back and forward buttons with the position "2 / 5" (PRD D-3). Hidden when there is one page. */
export function Pagination({
  page,
  pageCount,
  onPageChange,
  labels = ["Previous", "Next"],
  className,
}: PaginationProps) {
  if (pageCount <= 1 && page <= 1) return null;
  const [back, forward] = labels;
  return (
    <nav aria-label="Pagination" className={cn("flex items-center gap-4", className)}>
      <Button variant="outline" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
        {back}
      </Button>
      <span className="text-muted-foreground font-mono text-sm">
        <span className="text-foreground">{page}</span> / {pageCount}
      </span>
      <Button variant="outline" disabled={page >= pageCount} onClick={() => onPageChange(page + 1)}>
        {forward}
      </Button>
    </nav>
  );
}
