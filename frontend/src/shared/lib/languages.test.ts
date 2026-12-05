import { describe, expect, it } from "vitest";
import { languageInfo } from "./languages";

describe("languages", () => {
  it("tolerates unknown and empty languages", () => {
    expect(languageInfo("TypeScript").label).toBe("TypeScript");
    expect(languageInfo("").label).toBe("Plain text");
    expect(languageInfo("cobol")).toMatchObject({ label: "cobol", shiki: null });
  });
});
