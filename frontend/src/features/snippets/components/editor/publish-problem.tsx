import type { ReactNode } from "react";
import { describeError, isApiError } from "@/shared/api/errors";

/** Why a publish failed, in the terms the reader acts on. An ended session is handled separately. */
export type PublishProblem = { kind: "limit" } | { kind: "uncertain" } | { kind: "other"; message: string };

export function toPublishProblem(error: unknown): PublishProblem {
  if (isApiError(error, "conflict")) return { kind: "limit" };
  // The request may have reached the server before it failed, so the snippet may exist.
  if (isApiError(error, "network") || isApiError(error, "timeout") || isApiError(error, "server")) {
    return { kind: "uncertain" };
  }
  return { kind: "other", message: describeError(error) };
}

export function PublishProblemAlert({
  problem,
  mySnippetsLink,
}: {
  problem: PublishProblem;
  mySnippetsLink: ReactNode;
}) {
  return (
    <div role="alert" className="bg-muted mt-5 rounded-xl p-4 text-sm">
      {problem.kind === "limit" && (
        <p>
          You've reached the limit of 1,000 snippets. Expired snippets still count toward it and can't be
          removed yet. See {mySnippetsLink}.
        </p>
      )}
      {problem.kind === "uncertain" && (
        <p>We couldn't confirm your snippet was published. Check {mySnippetsLink} before trying again.</p>
      )}
      {problem.kind === "other" && <p>{problem.message}</p>}
    </div>
  );
}
