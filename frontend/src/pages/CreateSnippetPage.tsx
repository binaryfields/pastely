import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { SnippetForm } from "@/components/snippet/SnippetForm";
import { useCreateSnippet } from "@/hooks/useSnippets";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { CreateSnippetRequest } from "@/api/types";

export function CreateSnippetPage() {
  const navigate = useNavigate();
  const createSnippet = useCreateSnippet();

  const handleSubmit = async (data: CreateSnippetRequest) => {
    try {
      const snippet = await createSnippet.mutateAsync(data);
      toast.success("Snippet created");
      navigate(`/snippets/${snippet.id}`);
    } catch {
      toast.error("Failed to create snippet");
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <Card>
        <CardHeader>
          <CardTitle>Create Snippet</CardTitle>
          <CardDescription>Share your code with the world</CardDescription>
        </CardHeader>
        <CardContent>
          <SnippetForm
            onSubmit={handleSubmit}
            isLoading={createSnippet.isPending}
          />
        </CardContent>
      </Card>
    </div>
  );
}
