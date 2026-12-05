/** Length in Unicode code points, which is how the server's validator counts (PRD §4.3). */
export function codePointLength(value: string): number {
  let count = 0;
  for (const _ of value) count++;
  return count;
}

const encoder = new TextEncoder();

/** Length in UTF-8 bytes (bcrypt's 72-byte password limit, snippet `size`). */
export function utf8ByteLength(value: string): number {
  return encoder.encode(value).length;
}

/** Removes one trailing newline, which editors add and which should not render as an empty line. */
export function withoutTrailingNewline(value: string): string {
  return value.endsWith("\n") ? value.slice(0, -1) : value;
}

export function lineCount(value: string): number {
  if (value === "") return 0;
  return withoutTrailingNewline(value).split("\n").length;
}

/** First non-empty line, used as the one-line excerpt in list rows. */
export function firstLine(value: string): string {
  return value.split("\n").find((line) => line.trim() !== "") ?? "";
}

/** File-name-safe slug for downloads. */
export function slugify(value: string): string {
  const slug = value
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return slug || "snippet";
}
