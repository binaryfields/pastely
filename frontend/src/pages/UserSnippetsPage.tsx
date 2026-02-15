import { useParams } from "react-router-dom";
import { SnippetListView } from "@/features/snippets/components/SnippetListView";
import { useSnippetsByUsername } from "@/features/snippets/hooks";
import { useSnippetListParams } from "@/features/snippets/useSnippetListParams";

export function UserSnippetsPage() {
  const { username } = useParams<{ username: string }>();
  const controls = useSnippetListParams();
  const { page, sortBy, sortOrder } = controls;
  const { data, isLoading, error } = useSnippetsByUsername(username ?? "", {
    page,
    sortBy,
    sortOrder,
  });

  return (
    <SnippetListView
      title={`${username}'s Snippets`}
      data={data}
      isLoading={isLoading}
      error={error}
      controls={controls}
    />
  );
}
