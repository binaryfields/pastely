import { useNavigate } from "react-router-dom";
import { CreateSnippetForm } from "@/features/snippets/components/CreateSnippetForm";

export function CreateSnippetPage() {
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="space-y-1">
        <p className="font-mono text-xs tracking-wide text-muted-foreground uppercase">
          New paste
        </p>
        <h1 className="font-display text-2xl font-bold tracking-tight">
          Create a snippet
        </h1>
        <p className="text-sm text-muted-foreground">
          Paste your code, pick a language, and share the link.
        </p>
      </header>
      <CreateSnippetForm
        onSuccess={(snippet) => navigate(`/snippets/${snippet.id}`)}
      />
    </div>
  );
}
