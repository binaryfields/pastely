import { z } from "zod";
import { codePointLength, utf8ByteLength } from "@/shared/lib/text";

/** Client-side rules mirroring the server and database limits (PRD §4.3). */

const email = z
  .string()
  .trim()
  .min(1, "Enter your email.")
  .refine((value) => codePointLength(value) <= 50, "Use at most 50 characters.")
  .pipe(z.email("Enter a valid email address."));

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password."),
});

export const USERNAME_PATTERN = /^[a-zA-Z0-9_-]{3,30}$/;

export const registerSchema = z.object({
  email,
  username: z.string().trim().regex(USERNAME_PATTERN, "Use 3–30 letters, digits, dashes or underscores."),
  password: z
    .string()
    .refine((value) => codePointLength(value) >= 8, "Use at least 8 characters.")
    .refine(
      (value) => utf8ByteLength(value) <= 72,
      "Use at most 72 bytes (about 72 Latin characters, fewer with accents or emoji).",
    ),
});

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;
