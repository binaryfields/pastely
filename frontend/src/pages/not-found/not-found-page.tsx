import { Link } from "@tanstack/react-router";
import { NotFoundIcon, PageState } from "@/shared/components/state";
import { useDocumentTitle } from "@/shared/hooks/use-document-title";
import { Button } from "@/shared/ui/button";

export function NotFoundPage() {
  useDocumentTitle("Not found");
  return (
    <PageState
      icon={<NotFoundIcon />}
      eyebrow="404"
      title="This page doesn't exist"
      actions={
        <Button asChild>
          <Link to="/">Explore snippets</Link>
        </Button>
      }
    >
      Check the address, or start from the list of recent snippets.
    </PageState>
  );
}
