import { useAuth } from "@/features/auth/useAuth";
import { SnippetListView } from "@/features/snippets/components/SnippetListView";
import { useSnippetsByUsername } from "@/features/snippets/hooks";
import { useSnippetListParams } from "@/features/snippets/useSnippetListParams";

export function DashboardPage() {
  const { user } = useAuth();
  const controls = useSnippetListParams();
  const { page, sortBy, sortOrder } = controls;
  const { data, isLoading, error } = useSnippetsByUsername(
    user?.username ?? "",
    { page, sortBy, sortOrder },
  );

  return (
    <SnippetListView
      title="My Snippets"
      description="Manage your code snippets"
      data={data}
      isLoading={isLoading}
      error={error}
      controls={controls}
    />
  );
}
