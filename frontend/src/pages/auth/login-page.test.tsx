import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { saveDraft } from "@/features/snippets";
import { renderApp } from "@/test/render";

describe("context notice (A-10)", () => {
  it("explains that the draft is kept when publishing needs sign-in", async () => {
    saveDraft({ title: "Kept", language: "go", expiresInDays: 7, content: "x" });
    renderApp("/login?next=%2Fnew");
    expect(await screen.findByText("Sign in to publish. Your draft is kept.")).toBeInTheDocument();
  });

  it("explains an expired session", async () => {
    renderApp("/login?next=%2Fs%2Fabc&reason=expired");
    expect(await screen.findByText("Your session has expired. Sign in to continue.")).toBeInTheDocument();
  });
});
