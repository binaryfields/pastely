import { HomeHero } from "@/features/snippets/components/HomeHero";
import { SnippetList } from "@/features/snippets/components/SnippetList";
import { useSnippets } from "@/features/snippets/hooks";
import { useSnippetListControls } from "@/features/snippets/useSnippetListControls";

export function HomePage() {
  const controls = useSnippetListControls();
  const { page, sortBy, sortOrder } = controls;
  const { data, isLoading, error } = useSnippets({ page, sortBy, sortOrder });

  return (
    <div className="space-y-10">
      <HomeHero />
      <SnippetList
        eyebrow="Community"
        title="Public snippets"
        description="Fresh pastes shared by developers."
        data={data}
        isLoading={isLoading}
        error={error}
        controls={controls}
        emptyTitle="No public snippets yet"
        emptyHint="Paste something above to start the collection."
      />
    </div>
  );
}
