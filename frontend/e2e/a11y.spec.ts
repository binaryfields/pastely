import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import { uniqueUser } from "./helpers";

/**
 * Automated accessibility checks (PRD M7, §8): every page and key state, in both themes, against
 * WCAG 2.2 A/AA rules. axe finds a subset of issues; the screen-reader checklist covers the rest.
 */
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

interface Account {
  session: Record<string, unknown>;
  username: string;
  snippetId: string;
}

let account: Account;

test.beforeAll(async ({ request }) => {
  const user = uniqueUser("a11y");
  const auth = await (await request.post("/v1/auth/register", { data: user })).json();
  const created = await request.post("/v1/snippets", {
    headers: { Authorization: `Bearer ${auth.token.access_token}` },
    data: {
      title: "Accessible snippet",
      language: "typescript",
      expires_at: 1,
      content: 'import { useState } from "react";\n\nexport const answer = 42;\n',
    },
  });
  account = {
    username: user.username,
    snippetId: (await created.json()).id,
    session: {
      sessionId: "a11y",
      user: auth.user,
      accessToken: auth.token.access_token,
      refreshToken: auth.token.refresh_token,
      accessExpiresAt: Date.now() + auth.token.expires_in * 1000,
    },
  };
});

async function prepare(page: Page, theme: "dark" | "light", signedIn: boolean) {
  await page.addInitScript(
    ([t, session]) => {
      localStorage.setItem("pastely.theme", t);
      if (session) localStorage.setItem("pastely.session", JSON.stringify(session));
    },
    [theme, signedIn ? account.session : null] as const,
  );
}

async function expectNoViolations(page: Page) {
  // Let lazy highlighting and fonts settle so contrast is checked on the final colors.
  await page.waitForTimeout(400);
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  const summary = results.violations.map(
    (v) => `${v.id} (${v.impact}): ${v.help}\n  ${v.nodes.map((n) => n.target.join(" ")).join("\n  ")}`,
  );
  expect(summary, summary.join("\n\n")).toEqual([]);
}

for (const theme of ["dark", "light"] as const) {
  test.describe(`${theme} theme`, () => {
    test("Explore, with a peek open", async ({ page }) => {
      await prepare(page, theme, false);
      await page.goto("/");
      await page.getByRole("heading", { name: "Explore" }).waitFor();
      await page
        .getByRole("button", { name: /^Peek at / })
        .first()
        .click();
      await expectNoViolations(page);
    });

    test("snippet page, anonymous", async ({ page }) => {
      await prepare(page, theme, false);
      await page.goto(`/s/${account.snippetId}`);
      await page.getByRole("heading", { level: 1, name: "Accessible snippet" }).waitFor();
      await expectNoViolations(page);
    });

    test("snippet page, owner, with the delete dialog open", async ({ page, isMobile }) => {
      await prepare(page, theme, true);
      await page.goto(`/s/${account.snippetId}`);
      await page.getByRole("heading", { level: 1, name: "Accessible snippet" }).waitFor();
      if (isMobile) {
        await page.getByRole("button", { name: "More actions" }).click();
        await page.getByRole("menuitem", { name: "Delete" }).click();
      } else {
        await page.getByRole("button", { name: "Delete" }).click();
      }
      await page.getByRole("alertdialog").waitFor();
      await expectNoViolations(page);
    });

    test("user page", async ({ page }) => {
      await prepare(page, theme, false);
      await page.goto(`/u/${account.username}`);
      await page.getByText("Accessible snippet").first().waitFor();
      await expectNoViolations(page);
    });

    test("new snippet", async ({ page }) => {
      await prepare(page, theme, true);
      await page.goto("/new");
      await page.getByLabel("Title").fill("Checking contrast");
      await expectNoViolations(page);
    });

    test("sign in, from /new", async ({ page }) => {
      await prepare(page, theme, false);
      await page.goto("/login?next=%2Fnew");
      await page.getByRole("heading", { name: "Sign in" }).waitFor();
      await expectNoViolations(page);
    });

    test("create account, with errors", async ({ page }) => {
      await prepare(page, theme, false);
      await page.goto("/register");
      await page.getByLabel("Password", { exact: true }).fill("abc");
      await page.getByRole("button", { name: "Create account" }).click();
      await page.getByText("Enter your email.").waitFor();
      await expectNoViolations(page);
    });

    test("expired snippet and 404", async ({ page }) => {
      await prepare(page, theme, false);
      await page.goto("/s/does-not-exist");
      await page.getByRole("heading", { name: "This snippet doesn't exist or has expired" }).waitFor();
      await expectNoViolations(page);
      await page.goto("/nowhere");
      await page.getByRole("heading", { name: "This page doesn't exist" }).waitFor();
      await expectNoViolations(page);
    });
  });
}
