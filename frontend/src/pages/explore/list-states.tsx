import { describeError } from "@/shared/api/errors";
import { Button } from "@/shared/ui/button";
import { Skeleton } from "@/shared/ui/skeleton";

export function ListSkeleton() {
  return (
    <div className="mt-8 flex flex-col gap-2 pl-14 sm:pl-24" aria-hidden="true">
      {Array.from({ length: 6 }, (_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static placeholders
        <Skeleton key={i} className="h-[70px] rounded-xl" />
      ))}
    </div>
  );
}

export function ListError({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  return (
    <div role="alert" className="border-border bg-card mt-10 rounded-2xl border p-6">
      <p>{describeError(error)}</p>
      <Button className="mt-4" variant="outline" onClick={onRetry}>
        Retry
      </Button>
    </div>
  );
}

export function ListEmpty({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="border-border mt-10 rounded-2xl border border-dashed p-8 text-center">
      <p className="text-lg font-medium">{title}</p>
      {children && <div className="text-muted-foreground mt-2">{children}</div>}
    </div>
  );
}
