import { useNavigate } from "react-router-dom";
import { CreateSnippetForm } from "@/features/snippets/components/CreateSnippetForm";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/ui/card";

export function CreateSnippetPage() {
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-3xl">
      <Card>
        <CardHeader>
          <CardTitle>Create Snippet</CardTitle>
          <CardDescription>Share your code with the world</CardDescription>
        </CardHeader>
        <CardContent>
          <CreateSnippetForm
            onSuccess={(snippet) => navigate(`/snippets/${snippet.id}`)}
          />
        </CardContent>
      </Card>
    </div>
  );
}
