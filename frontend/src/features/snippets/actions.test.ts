import { describe, expect, it } from "vitest";
import { languageInfo } from "@/shared/lib/languages";
import { fileName } from "./actions";

describe("fileName", () => {
  it("slugs the title and adds the language's extension", () => {
    expect(fileName("useDebounced — a tiny hook", languageInfo("typescript"))).toBe(
      "usedebounced-a-tiny-hook.ts",
    );
  });

  it("names an untitled snippet, as the create form shows it", () => {
    expect(fileName("  ", languageInfo("plaintext"))).toBe("untitled.txt");
  });
});
