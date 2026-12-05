import { Button } from "@/shared/ui/button";

interface PaginationProps {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  /** Label the buttons Newer / Older when the list is newest first. */
  newestFirst?: boolean;
}

/** Newer / Older with the position (PRD D-3). */
export function Pagination({ page, pageCount, onPageChange, newestFirst = false }: PaginationProps) {
  const [back, forward] = newestFirst ? ["Newer", "Older"] : ["Previous", "Next"];
  if (pageCount <= 1 && page <= 1) return null;
  return (
    <nav aria-label="Pagination" className="mt-10 flex items-center gap-4 pl-14 sm:pl-24">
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
