import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/select";
import type { SortBy, SortOrder } from "@/features/snippets/api";

const SORT_OPTIONS = [
  { value: "created_at:desc", label: "Newest first" },
  { value: "created_at:asc", label: "Oldest first" },
  { value: "views:desc", label: "Most viewed" },
  { value: "title:asc", label: "Title A\u2013Z" },
  { value: "title:desc", label: "Title Z\u2013A" },
] as const;

interface SnippetSortSelectProps {
  sortBy: SortBy;
  sortOrder: SortOrder;
  onSortChange: (sortBy: SortBy, sortOrder: SortOrder) => void;
}

export function SnippetSortSelect({
  sortBy,
  sortOrder,
  onSortChange,
}: SnippetSortSelectProps) {
  const handleChange = (value: string) => {
    const [newSortBy, newSortOrder] = value.split(":") as [SortBy, SortOrder];
    onSortChange(newSortBy, newSortOrder);
  };

  return (
    <Select value={`${sortBy}:${sortOrder}`} onValueChange={handleChange}>
      <SelectTrigger size="sm">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {SORT_OPTIONS.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
