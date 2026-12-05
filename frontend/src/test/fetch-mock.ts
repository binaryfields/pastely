import { vi } from "vitest";

export interface Call {
  url: string;
  method: string;
  authorization: string | null;
  body: unknown;
}

type Handler = (call: Call) => Response | Promise<Response>;

/** Replaces global fetch with a queue of handlers and records every call. */
export function mockFetch(...handlers: Handler[]) {
  const calls: Call[] = [];
  const queue = [...handlers];
  const fn = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const headers = new Headers(init?.headers);
    const call: Call = {
      url: String(input),
      method: init?.method ?? "GET",
      authorization: headers.get("Authorization"),
      body: typeof init?.body === "string" ? JSON.parse(init.body) : undefined,
    };
    calls.push(call);
    const handler = queue.shift();
    if (!handler) throw new Error(`Unexpected fetch: ${call.method} ${call.url}`);
    return handler(call);
  });
  vi.stubGlobal("fetch", fn);
  return { calls, fn };
}

export function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

export function text(status: number, body: string): Response {
  return new Response(body, { status, headers: { "Content-Type": "text/plain" } });
}

export function networkError(): Response {
  throw new TypeError("Failed to fetch");
}

type Route = [
  method: string,
  pattern: RegExp,
  respond: (call: Call, url: URL) => Response | Promise<Response>,
];

/** Routes fetch calls by method and URL pattern, for screens that fire several requests. */
export function routeFetch(...routes: Route[]) {
  const calls: Call[] = [];
  const fn = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const headers = new Headers(init?.headers);
    const call: Call = {
      url: String(input),
      method: init?.method ?? "GET",
      authorization: headers.get("Authorization"),
      body: typeof init?.body === "string" ? JSON.parse(init.body) : undefined,
    };
    calls.push(call);
    const url = new URL(call.url, "http://localhost");
    const route = routes.find(([method, pattern]) => method === call.method && pattern.test(url.pathname));
    if (!route) throw new Error(`Unexpected fetch: ${call.method} ${call.url}`);
    return route[2](call, url);
  });
  vi.stubGlobal("fetch", fn);
  return { calls, fn };
}

export function pageOf(items: unknown[], url?: URL, total = items.length) {
  return json(200, {
    items,
    total_count: total,
    page: Number(url?.searchParams.get("page") ?? 1),
    page_size: Number(url?.searchParams.get("page_size") ?? 20),
  });
}
