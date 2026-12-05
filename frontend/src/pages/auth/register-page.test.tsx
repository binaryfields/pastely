import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { json, routeFetch } from "@/test/fetch-mock";
import { renderApp } from "@/test/render";

describe("already registered (A-11)", () => {
  it("links an already-registered email to sign-in with the email filled in", async () => {
    routeFetch(["POST", /^\/v1\/auth\/register$/, () => json(409, { error: "email already in use" })]);
    const { user } = renderApp("/register");
    await user.type(await screen.findByLabelText("Email"), "mira@example.com");
    await user.type(screen.getByLabelText("Username"), "mira");
    await user.type(screen.getByLabelText("Password", { selector: "input" }), "correct-horse");
    await user.click(screen.getByRole("button", { name: "Create account" }));
    await user.click(await screen.findByRole("link", { name: "Sign in instead" }));
    expect(await screen.findByRole("heading", { name: "Sign in" })).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toHaveValue("mira@example.com");
    expect(window.location.search).not.toContain("mira");
  });
});

describe("password feedback (A-12)", () => {
  it("counts toward 8 characters and warns near the 72-byte limit", async () => {
    const { user } = renderApp("/register");
    const input = await screen.findByLabelText("Password", { selector: "input" });
    await user.type(input, "abcde");
    expect(screen.getByText("Use at least 8 characters (5 so far).")).toBeInTheDocument();
    await user.type(input, "fgh");
    expect(screen.getByText("Looks good.")).toBeInTheDocument();
    fireEvent.change(input, { target: { value: "é".repeat(31) } });
    expect(screen.getByText("62 of 72 bytes used.")).toBeInTheDocument();
  });
});
