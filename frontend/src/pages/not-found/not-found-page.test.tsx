import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { routeFetch } from "@/test/fetch-mock";
import { renderApp } from "@/test/render";

describe("unknown routes (G-9)", () => {
  it("shows a 404 for unknown routes", async () => {
    routeFetch();
    renderApp("/nowhere");
    expect(await screen.findByRole("heading", { name: "This page doesn't exist" })).toBeInTheDocument();
  });
});
