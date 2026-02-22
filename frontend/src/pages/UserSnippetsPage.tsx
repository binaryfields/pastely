import { useParams } from "react-router-dom";
import { SnippetList } from "@/features/snippets/components/SnippetList";
import { useSnippetsByUsername } from "@/features/snippets/hooks";
import { useSnippetListControls } from "@/features/snippets/useSnippetListControls";

export function UserSnippetsPage() {
  const { username } = useParams<{ username: string }>();
  const controls = useSnippetListControls();
  const { page, sortBy, sortOrder } = controls;
  const { data, isLoading, error } = useSnippetsByUsername(username ?? "", {
    page,
    sortBy,
    sortOrder,
  });

  return (
    <SnippetList
      title={`${username}'s Snippets`}
      data={data}
      isLoading={isLoading}
      error={error}
      controls={controls}
    />
  );
}
