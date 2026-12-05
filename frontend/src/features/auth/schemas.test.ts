import { describe, expect, it } from "vitest";
import { registerSchema } from "./schemas";

describe("register rules", () => {
  it("enforces the 72-byte password limit and code-point minimum", () => {
    const base = { email: "a@b.co", username: "mira" };
    expect(registerSchema.safeParse({ ...base, password: "a".repeat(72) }).success).toBe(true);
    expect(registerSchema.safeParse({ ...base, password: "a".repeat(73) }).success).toBe(false);
    expect(registerSchema.safeParse({ ...base, password: "é".repeat(37) }).success).toBe(false);
    expect(registerSchema.safeParse({ ...base, password: "😀😀😀😀😀😀😀" }).success).toBe(false);
  });

  it("limits email and username length", () => {
    const longEmail = `${"a".repeat(45)}@b.com`;
    expect(
      registerSchema.safeParse({ email: longEmail, username: "mira", password: "12345678" }).success,
    ).toBe(false);
    expect(registerSchema.safeParse({ email: "a@b.co", username: "ab", password: "12345678" }).success).toBe(
      false,
    );
  });
});
