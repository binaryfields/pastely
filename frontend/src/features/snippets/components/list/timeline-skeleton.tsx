import { Skeleton } from "@/shared/ui/skeleton";

/** Timeline-shaped placeholders while a list loads (no spinners). */
export function TimelineSkeleton() {
  return (
    <div className="mt-8 flex flex-col gap-2" aria-hidden="true">
      {Array.from({ length: 6 }, (_, i) => (
        <div
          // biome-ignore lint/suspicious/noArrayIndexKey: static placeholders
          key={i}
          className="grid grid-cols-[44px_12px_minmax(0,1fr)] items-center gap-x-2 sm:grid-cols-[64px_16px_minmax(0,1fr)] sm:gap-x-4"
        >
          <Skeleton className="ml-auto h-3.5 w-10" />
          <Skeleton className="mx-auto size-2.5 rounded-full" />
          <Skeleton className="h-[62px] rounded-xl" />
        </div>
      ))}
    </div>
  );
}
