import { useParams } from "react-router-dom";
import { ProfileHeader } from "@/features/snippets/components/ProfileHeader";
import { SnippetList } from "@/features/snippets/components/SnippetList";
import { useSnippetsByUsername } from "@/features/snippets/hooks";
import { useSnippetListControls } from "@/features/snippets/useSnippetListControls";

export function UserSnippetsPage() {
  const { username = "" } = useParams<{ username: string }>();
  const controls = useSnippetListControls();
  const { page, sortBy, sortOrder } = controls;
  const { data, isLoading, error } = useSnippetsByUsername(username, {
    page,
    sortBy,
    sortOrder,
  });

  return (
    <SnippetList
      header={
        <ProfileHeader username={username} count={data?.total_count} />
      }
      data={data}
      isLoading={isLoading}
      error={error}
      controls={controls}
      emptyTitle={`${username} hasn't shared anything yet`}
      emptyHint="Check back later for public snippets."
    />
  );
}
