import { screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { sessionStore } from "@/shared/session/store";
import { mira, tokensFor } from "@/test/factories";
import { json, mockFetch } from "@/test/fetch-mock";
import { renderWithQuery } from "@/test/render";
import { LoginForm } from "./login-form";
import { RegisterForm } from "./register-form";

async function fillRegister(user: ReturnType<typeof renderWithQuery>["user"], password = "correct-horse") {
  await user.type(screen.getByLabelText("Email"), "mira@example.com");
  await user.type(screen.getByLabelText("Username"), "mira");
  await user.type(screen.getByLabelText("Password", { selector: "input" }), password);
}

describe("RegisterForm", () => {
  it("shows the client rules before calling the API", async () => {
    const { fn } = mockFetch();
    const { user } = renderWithQuery(<RegisterForm onSuccess={vi.fn()} />);
    await user.type(screen.getByLabelText("Username"), "a!");
    await user.type(screen.getByLabelText("Password", { selector: "input" }), "short");
    await user.click(screen.getByRole("button", { name: "Create account" }));
    expect(await screen.findByText("Enter your email.")).toBeInTheDocument();
    expect(screen.getByText("Use 3–30 letters, digits, dashes or underscores.")).toBeInTheDocument();
    expect(screen.getByText("Use at least 8 characters.")).toBeInTheDocument();
    expect(fn).not.toHaveBeenCalled();
  });

  it("maps a 409 on the email to the email field", async () => {
    mockFetch(() => json(409, { error: "email already in use" }));
    const { user } = renderWithQuery(<RegisterForm onSuccess={vi.fn()} />);
    await fillRegister(user);
    await user.click(screen.getByRole("button", { name: "Create account" }));
    expect(await screen.findByText("This email is already registered.")).toBeInTheDocument();
  });

  it("maps a 409 on the username to the username field", async () => {
    mockFetch(() => json(409, { error: "username already taken" }));
    const { user } = renderWithQuery(<RegisterForm onSuccess={vi.fn()} />);
    await fillRegister(user);
    await user.click(screen.getByRole("button", { name: "Create account" }));
    expect(await screen.findByText("This username is taken.")).toBeInTheDocument();
  });

  it("sends one request when submitted twice, then signs in", async () => {
    let release: (response: Response) => void = () => {};
    const { fn } = mockFetch(() => new Promise<Response>((resolve) => (release = resolve)));
    const onSuccess = vi.fn();
    const { user } = renderWithQuery(<RegisterForm onSuccess={onSuccess} />);
    await fillRegister(user);
    await user.click(screen.getByRole("button", { name: "Create account" }));
    await user.keyboard("{Enter}");
    expect(screen.getByRole("button", { name: "Creating account…" })).toBeDisabled();
    release(json(200, { user: mira, token: tokensFor("mira") }));
    await waitFor(() => expect(onSuccess).toHaveBeenCalledOnce());
    expect(fn).toHaveBeenCalledOnce();
    expect(sessionStore.get()?.user.username).toBe("mira");
  });
});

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
