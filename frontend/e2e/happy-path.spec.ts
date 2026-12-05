import { expect, test } from "@playwright/test";
import { register, signIn, signOut, uniqueUser } from "./helpers";

test.describe.configure({ mode: "serial" });

test("anonymous visitors are sent to sign-in from /new and come back", async ({ page }) => {
  await page.goto("/new");
  await expect(page).toHaveURL(/\/login\?next=%2Fnew/);
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
});

test("publish, browse, peek, like from another account, delete", async ({ page, isMobile }) => {
  const author = uniqueUser("author");
  const fan = uniqueUser("fan");
  const title = `Debounce hook ${Date.now()}`;

  // Register and publish.
  await register(page, author, "/new");
  await page.getByLabel("Title").fill(title);
  await page.getByRole("combobox").first().click();
  await page.getByPlaceholder("Search languages…").fill("typescript");
  await page.getByRole("option", { name: /^TypeScript/ }).click();
  await page.getByLabel("Content").fill('import { useEffect } from "react";\n\nexport const x = 1;');
  await page.getByRole("button", { name: "Publish" }).click();

  await expect(page).toHaveURL(/\/s\/[\w-]+$/);
  const snippetUrl = page.url();
  await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
  // The author's first look comes from the cache, so no view is counted (PRD C-6).
  await expect(page.locator("dt", { hasText: /^Views$/ }).locator("..")).toContainText("0");

  // The snippet shows up on Explore, and peek expands in place.
  await page.goto("/");
  const row = page.getByRole("listitem").filter({ hasText: title });
  await expect(row).toBeVisible();
  await row.getByRole("button", { name: `Peek at ${title}` }).click();
  await expect(row.getByRole("link", { name: "Open snippet" })).toBeVisible();
  await expect(row.getByText("export const x = 1;")).toBeVisible();

  // Another account likes it.
  if (!isMobile) await signOut(page, author.username);
  else await page.evaluate(() => localStorage.clear());
  await register(page, fan);
  await page.goto(snippetUrl);
  const like = page.getByRole("button", { name: /^Like 0 likes$/ });
  await like.click();
  await expect(page.getByRole("button", { name: /^Liked 1 likes$/ })).toBeVisible();
  // The compact mobile stat strip leaves out the "+1 you" note (PRD R-14).
  if (!isMobile) await expect(page.getByText("+1 you")).toBeVisible();

  // The author deletes it.
  await page.evaluate(() => localStorage.clear());
  await signIn(page, author, new URL(snippetUrl).pathname);
  // On phones, Delete lives in the "more" menu (PRD R-14).
  if (isMobile) {
    await page.getByRole("button", { name: "More actions" }).click();
    await page.getByRole("menuitem", { name: "Delete" }).click();
  } else {
    await page.getByRole("button", { name: "Delete" }).click();
  }
  await page.getByRole("alertdialog").getByRole("button", { name: "Delete" }).click();
  await expect(page).toHaveURL(new RegExp(`/u/${author.username}`));
  await expect(page.getByText("Snippet deleted.")).toBeVisible();

  await page.goto(snippetUrl);
  await expect(
    page.getByRole("heading", { name: "This snippet doesn't exist or has expired" }),
  ).toBeVisible();
});

test("a stale access token recovers silently on a public page", async ({ page }) => {
  const user = uniqueUser("stale");
  await register(page, user);
  await page.evaluate(() => {
    const raw = localStorage.getItem("pastely.session");
    if (!raw) throw new Error("no session");
    const session = JSON.parse(raw);
    session.accessToken = "not-a-valid-token";
    localStorage.setItem("pastely.session", JSON.stringify(session));
  });
  await page.reload();
  await expect(page.getByRole("heading", { name: "Explore" })).toBeVisible();
  await expect(
    page.getByRole("button", { name: `@${user.username}` }).or(page.getByText(`@${user.username}`)),
  ).toBeVisible();
});

test("an invalid refresh token ends the session but keeps the draft", async ({ page }) => {
  const user = uniqueUser("expired");
  await register(page, user, "/new");
  await page.getByLabel("Title").fill("Survives sign-in");
  await page.getByLabel("Content").fill("echo kept");
  await page.waitForTimeout(400); // the draft saves after a short debounce
  await page.evaluate(() => {
    const raw = localStorage.getItem("pastely.session");
    if (!raw) throw new Error("no session");
    const session = JSON.parse(raw);
    session.accessToken = "bad";
    session.refreshToken = "bad";
    localStorage.setItem("pastely.session", JSON.stringify(session));
  });
  // Storage writes reach other tabs through events; this tab picks them up on reload.
  await page.reload();
  await expect(page.getByLabel("Title")).toHaveValue("Survives sign-in");
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page).toHaveURL(/\/login\?next=%2Fnew/);
  await signIn(page, user, "/new");
  await expect(page.getByLabel("Title")).toHaveValue("Survives sign-in");
  await expect(page.getByLabel("Content")).toHaveValue("echo kept");
});
