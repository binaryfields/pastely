import { screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { json, mockFetch } from "@/test/fetch-mock";
import { renderWithQuery } from "@/test/render";
import { LoginForm } from "./login-form";

describe("LoginForm", () => {
  it("does not say which credential was wrong", async () => {
    mockFetch(() => json(401, { error: "invalid email or password" }));
    const { user } = renderWithQuery(<LoginForm onSuccess={vi.fn()} />);
    await user.type(screen.getByLabelText("Email"), "mira@example.com");
    await user.type(screen.getByLabelText("Password", { selector: "input" }), "wrong");
    await user.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Incorrect email or password.");
  });
});
