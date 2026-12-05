import { z } from "zod";
import { codePointLength } from "@/shared/lib/text";

export const EXPIRY_OPTIONS = [
  { days: 1, label: "1 day" },
  { days: 7, label: "1 week" },
  { days: 30, label: "1 month" },
  { days: 90, label: "3 months" },
  { days: 365, label: "1 year" },
] as const;

export const MAX_CONTENT = 65_536;
export const MAX_TITLE = 100;

/** Create-form rules mirroring the server (PRD §4.3), counted in code points. */
export const createSnippetSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Give your snippet a title.")
    .refine((value) => codePointLength(value) <= MAX_TITLE, `Use at most ${MAX_TITLE} characters.`),
  language: z.string().min(1).max(50),
  expiresInDays: z.union(EXPIRY_OPTIONS.map((option) => z.literal(option.days))),
  content: z
    .string()
    .refine((value) => value.trim() !== "", "Paste some content.")
    .refine(
      (value) => codePointLength(value) <= MAX_CONTENT,
      `Use at most ${MAX_CONTENT.toLocaleString("en-US")} characters.`,
    ),
});

export type CreateSnippetValues = z.infer<typeof createSnippetSchema>;
