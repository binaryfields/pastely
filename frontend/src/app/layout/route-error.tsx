import { type ErrorComponentProps, useRouter } from "@tanstack/react-router";
import { describeError } from "@/shared/api/errors";
import { Button } from "@/shared/ui/button";

export function RouteError({ error }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <main className="mx-auto flex max-w-lg flex-1 flex-col items-start justify-center gap-4 px-6 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Something went wrong</h1>
      <p className="text-muted-foreground">{describeError(error)}</p>
      <Button onClick={() => void router.invalidate()}>Try again</Button>
    </main>
  );
}
