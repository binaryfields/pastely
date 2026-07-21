import { useAuth } from "@/features/auth/hooks";
import { ProfileHeader } from "@/features/snippets/components/ProfileHeader";
import { SnippetList } from "@/features/snippets/components/SnippetList";
import { useSnippetsByUsername } from "@/features/snippets/hooks";
import { useSnippetListControls } from "@/features/snippets/useSnippetListControls";

export function DashboardPage() {
  const { user } = useAuth();
  const controls = useSnippetListControls();
  const { page, sortBy, sortOrder } = controls;
  const { data, isLoading, error } = useSnippetsByUsername(
    user?.username ?? "",
    { page, sortBy, sortOrder },
  );

  return (
    <SnippetList
      header={
        <ProfileHeader
          eyebrow="Your snippets"
          username={user?.username ?? ""}
          count={data?.total_count}
        />
      }
      data={data}
      isLoading={isLoading}
      error={error}
      controls={controls}
      emptyTitle="You haven't pasted anything yet"
      emptyHint="Create your first snippet and it'll show up here."
    />
  );
}
