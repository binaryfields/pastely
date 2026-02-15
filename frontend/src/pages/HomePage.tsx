import { SnippetListView } from "@/features/snippets/components/SnippetListView";
import { useSnippets } from "@/features/snippets/hooks";
import { useSnippetListParams } from "@/features/snippets/useSnippetListParams";

export function HomePage() {
  const controls = useSnippetListParams();
  const { page, sortBy, sortOrder } = controls;
  const { data, isLoading, error } = useSnippets({ page, sortBy, sortOrder });

  return (
    <SnippetListView
      title="Public Snippets"
      description="Browse code snippets shared by the community"
      data={data}
      isLoading={isLoading}
      error={error}
      controls={controls}
    />
  );
}
