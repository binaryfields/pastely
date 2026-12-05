import { describe, expect, it } from "vitest";
import { ApiError } from "@/shared/api/errors";
import { toPublishProblem } from "./publish-problem";

describe("toPublishProblem", () => {
  it("explains the snippet limit on 409", () => {
    expect(toPublishProblem(new ApiError(409, "conflict", "limit reached"))).toEqual({ kind: "limit" });
  });

  it.each([
    ["network", 0],
    ["timeout", 503],
    ["server", 500],
  ] as const)("treats a %s failure as uncertain, since the snippet may exist", (kind, status) => {
    expect(toPublishProblem(new ApiError(status, kind, "failed"))).toEqual({ kind: "uncertain" });
  });

  it("shows the server's message for anything else", () => {
    expect(toPublishProblem(new ApiError(422, "invalid", "title is too long"))).toEqual({
      kind: "other",
      message: "title is too long",
    });
  });
});
