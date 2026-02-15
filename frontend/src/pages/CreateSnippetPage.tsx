import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { SnippetForm } from "@/features/snippets/components/SnippetForm";
import { useCreateSnippet } from "@/features/snippets/hooks";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/ui/card";
import type { CreateSnippetRequest } from "@/features/snippets/api";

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
