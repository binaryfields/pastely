import { expect, type Page } from "@playwright/test";

export function uniqueUser(prefix: string) {
  const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  return {
    username: `${prefix}-${id}`.slice(0, 30),
    email: `${prefix}-${id}@example.test`,
    password: "correct-horse-1",
  };
}

export async function register(page: Page, user: ReturnType<typeof uniqueUser>, next = "/") {
  await page.goto(`/register?next=${encodeURIComponent(next)}`);
  await page.getByLabel("Email").fill(user.email);
  await page.getByLabel("Username").fill(user.username);
  await page.getByLabel("Password", { exact: true }).fill(user.password);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(next === "/" ? /\/$/ : new RegExp(next));
}

export async function signIn(page: Page, user: ReturnType<typeof uniqueUser>, next = "/") {
  await page.goto(`/login?next=${encodeURIComponent(next)}`);
  await page.getByLabel("Email").fill(user.email);
  await page.getByLabel("Password", { exact: true }).fill(user.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(next === "/" ? /\/$/ : new RegExp(next));
}

export async function signOut(page: Page, username: string) {
  await page.getByRole("button", { name: `@${username}` }).click();
  await page.getByRole("menuitem", { name: "Sign out" }).click();
}
