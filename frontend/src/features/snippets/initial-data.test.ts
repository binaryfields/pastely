import { afterEach, describe, expect, it } from "vitest";
import { snippetWire } from "@/test/factories";
import { DATA_ELEMENT_ID, resetInitialSnippet, takeInitialSnippet, wasSeeded } from "./initial-data";

function embed(content: string, type = "application/json") {
  const script = document.createElement("script");
  script.type = type;
  script.id = DATA_ELEMENT_ID;
  script.textContent = content;
  document.body.append(script);
}

afterEach(() => {
  resetInitialSnippet();
  document.getElementById(DATA_ELEMENT_ID)?.remove();
});

describe("takeInitialSnippet", () => {
  it("returns the embedded snippet once, for the matching id", () => {
    embed(JSON.stringify(snippetWire({ id: "abc", title: "Shared" })));
    expect(takeInitialSnippet("other")).toBeUndefined();
    const snippet = takeInitialSnippet("abc");
    expect(snippet).toMatchObject({ id: "abc", title: "Shared", liked: false });
    expect(snippet?.createdAt).toBeInstanceOf(Date);
    expect(wasSeeded("abc")).toBe(true);
    expect(takeInitialSnippet("abc")).toBeUndefined();
    expect(document.getElementById(DATA_ELEMENT_ID)).toBeNull();
  });

  it("ignores malformed or wrong-shaped blocks", () => {
    embed("{not json");
    expect(takeInitialSnippet("abc")).toBeUndefined();
    resetInitialSnippet();
    embed(JSON.stringify({ id: "abc", title: 42 }));
    expect(takeInitialSnippet("abc")).toBeUndefined();
    expect(wasSeeded("abc")).toBe(false);
  });

  it("ignores scripts that aren't JSON data blocks", () => {
    embed(JSON.stringify(snippetWire({ id: "abc" })), "text/plain");
    expect(takeInitialSnippet("abc")).toBeUndefined();
  });

  it("returns nothing when the page has no block", () => {
    expect(takeInitialSnippet("abc")).toBeUndefined();
  });
});
