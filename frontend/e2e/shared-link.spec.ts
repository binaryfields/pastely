import { type APIRequestContext, expect, test } from "@playwright/test";
import { uniqueUser } from "./helpers";

/**
 * Shared links served by the Go web slice (PRD M8, §7.9). These run against a production build
 * served by Go, because Vite's dev server doesn't inject anything:
 *   PW_WEB_URL=http://localhost:8090 PW_CHANNEL=chrome pnpm e2e shared-link
 */
const WEB_URL = process.env.PW_WEB_URL;
test.skip(!WEB_URL, "set PW_WEB_URL to a Go server with web.dir pointing at frontend/dist");
test.use({ baseURL: WEB_URL });

const SLACKBOT = "Slackbot-LinkExpanding 1.0 (+https://api.slack.com/robots)";

interface Author {
  username: string;
  token: string;
  session: Record<string, unknown>;
}

async function registerAuthor(request: APIRequestContext): Promise<Author> {
  const user = uniqueUser("share");
  const auth = await (await request.post("/v1/auth/register", { data: user })).json();
  return {
    username: user.username,
    token: auth.token.access_token,
    session: {
      sessionId: "shared-link",
      user: auth.user,
      accessToken: auth.token.access_token,
      refreshToken: auth.token.refresh_token,
      accessExpiresAt: Date.now() + auth.token.expires_in * 1000,
    },
  };
}

async function publish(request: APIRequestContext, author: Author, title: string): Promise<string> {
  const response = await request.post("/v1/snippets", {
    headers: { Authorization: `Bearer ${author.token}` },
    data: { title, language: "typescript", expires_at: 1, content: "export const shared = true;\n" },
  });
  return (await response.json()).id;
}

async function viewsOf(request: APIRequestContext, author: Author, id: string): Promise<number> {
  const page = await (await request.get(`/v1/users/${author.username}/snippets?page_size=100`)).json();
  return page.items.find((item: { id: string }) => item.id === id).views;
}

test("a shared link counts exactly one view and makes no detail request", async ({ page, request }) => {
  const author = await registerAuthor(request);
  const id = await publish(request, author, "One view per visit");
  const detailRequests: string[] = [];
  page.on("request", (r) => {
    if (new URL(r.url()).pathname === `/v1/snippets/${id}`) detailRequests.push(r.url());
  });

  await page.goto(`/s/${id}`);
  await expect(page.getByRole("heading", { level: 1, name: "One view per visit" })).toBeVisible();
  await expect(page).toHaveTitle("One view per visit · Pastely");
  expect(detailRequests).toEqual([]);
  expect(await viewsOf(request, author, id)).toBe(1);
});

test("link-preview crawlers get metadata and count no view", async ({ request }) => {
  const author = await registerAuthor(request);
  const id = await publish(request, author, "Unfurl me");

  const response = await request.get(`/s/${id}`, { headers: { "User-Agent": SLACKBOT } });
  expect(response.status()).toBe(200);
  const html = await response.text();
  expect(html).toContain('<meta property="og:title" content="Unfurl me" />');
  expect(html).toContain(`<meta property="og:url" content="${WEB_URL}/s/${id}" />`);
  expect(html).toContain('<script type="application/json" id="pastely-data">');
  expect(await viewsOf(request, author, id)).toBe(0);
});

test("a signed-in reader sees their own like", async ({ page, request }) => {
  const author = await registerAuthor(request);
  const id = await publish(request, author, "Already liked");
  await request.post(`/v1/snippets/${id}/like`, { headers: { Authorization: `Bearer ${author.token}` } });

  await page.addInitScript(
    (session) => localStorage.setItem("pastely.session", JSON.stringify(session)),
    author.session,
  );
  await page.goto(`/s/${id}`);
  const liked = page.getByRole("button", { name: /^Liked 1 likes$/ });
  await expect(liked).toBeVisible();
  await expect(liked).toBeEnabled();
  expect(await viewsOf(request, author, id)).toBe(1);
});

test("a hostile title renders as text", async ({ page, request }) => {
  const author = await registerAuthor(request);
  const title = "</script><script>window.__pwned = 1</script>";
  const id = await publish(request, author, title);

  await page.goto(`/s/${id}`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
  expect(await page.evaluate(() => (window as unknown as { __pwned?: number }).__pwned)).toBeUndefined();
});

test("a missing snippet returns 404 and the expired page", async ({ page }) => {
  const response = await page.goto("/s/does-not-exist");
  expect(response?.status()).toBe(404);
  await expect(
    page.getByRole("heading", { name: "This snippet doesn't exist or has expired" }),
  ).toBeVisible();
});
