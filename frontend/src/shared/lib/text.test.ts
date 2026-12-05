import { describe, expect, it } from "vitest";
import { codePointLength, firstLine, slugify, utf8ByteLength } from "./text";

describe("text", () => {
  it("counts code points like the server", () => {
    expect(codePointLength("😀")).toBe(1);
    expect("😀".length).toBe(2);
    expect(codePointLength("a".repeat(100))).toBe(100);
  });

  it("counts UTF-8 bytes", () => {
    expect(utf8ByteLength("a".repeat(72))).toBe(72);
    expect(utf8ByteLength("é")).toBe(2);
    expect(utf8ByteLength("😀")).toBe(4);
  });

  it("finds the first non-empty line and slugifies titles", () => {
    expect(firstLine("\n\n  x = 1\ny")).toBe("  x = 1");
    expect(slugify("useDebounced — a tiny hook!")).toBe("usedebounced-a-tiny-hook");
    expect(slugify("###")).toBe("snippet");
  });
});
