import { useAuth } from "@/features/auth/hooks";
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
      title="My Snippets"
      description="Manage your code snippets"
      data={data}
      isLoading={isLoading}
      error={error}
      controls={controls}
    />
  );
}
