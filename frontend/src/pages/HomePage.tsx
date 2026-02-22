import { SnippetList } from "@/features/snippets/components/SnippetList";
import { useSnippets } from "@/features/snippets/hooks";
import { useSnippetListControls } from "@/features/snippets/useSnippetListControls";

export function HomePage() {
  const controls = useSnippetListControls();
  const { page, sortBy, sortOrder } = controls;
  const { data, isLoading, error } = useSnippets({ page, sortBy, sortOrder });

  return (
    <SnippetList
      title="Public Snippets"
      description="Browse code snippets shared by the community"
      data={data}
      isLoading={isLoading}
      error={error}
      controls={controls}
    />
  );
}
