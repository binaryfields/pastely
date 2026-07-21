/**
 * Curated language identity: a display label and a recognizable dot color
 * (loosely following the community/GitHub language palette) for each language
 * the create form offers. Lets the snippet grid read at a glance instead of a
 * wall of identical gray badges.
 */
export interface LanguageMeta {
  label: string;
  color: string;
}

const LANGUAGES: Record<string, LanguageMeta> = {
  plaintext: { label: "Text", color: "oklch(0.6 0.01 80)" },
  javascript: { label: "JavaScript", color: "oklch(0.83 0.16 90)" },
  typescript: { label: "TypeScript", color: "oklch(0.6 0.14 245)" },
  python: { label: "Python", color: "oklch(0.62 0.11 235)" },
  go: { label: "Go", color: "oklch(0.72 0.11 210)" },
  rust: { label: "Rust", color: "oklch(0.62 0.14 45)" },
  java: { label: "Java", color: "oklch(0.62 0.15 50)" },
  c: { label: "C", color: "oklch(0.62 0.08 265)" },
  cpp: { label: "C++", color: "oklch(0.6 0.16 350)" },
  csharp: { label: "C#", color: "oklch(0.55 0.18 300)" },
  ruby: { label: "Ruby", color: "oklch(0.58 0.19 25)" },
  php: { label: "PHP", color: "oklch(0.58 0.12 285)" },
  swift: { label: "Swift", color: "oklch(0.7 0.18 45)" },
  kotlin: { label: "Kotlin", color: "oklch(0.62 0.16 310)" },
  html: { label: "HTML", color: "oklch(0.64 0.18 40)" },
  css: { label: "CSS", color: "oklch(0.6 0.15 280)" },
  json: { label: "JSON", color: "oklch(0.55 0.02 80)" },
  yaml: { label: "YAML", color: "oklch(0.62 0.14 20)" },
  sql: { label: "SQL", color: "oklch(0.65 0.12 200)" },
  bash: { label: "Bash", color: "oklch(0.65 0.16 145)" },
  markdown: { label: "Markdown", color: "oklch(0.6 0.02 250)" },
};

const FALLBACK: LanguageMeta = { label: "Code", color: "oklch(0.7 0.146 80)" };

export function languageMeta(language?: string): LanguageMeta {
  if (!language) return FALLBACK;
  return (
    LANGUAGES[language.toLowerCase()] ?? {
      label: language,
      color: FALLBACK.color,
    }
  );
}

/**
 * A conventional file extension per language, so a snippet title can be shown
 * as a filename (e.g. "server" → "server.go") in the editor-style chrome.
 */
const EXTENSIONS: Record<string, string> = {
  plaintext: "txt",
  javascript: "js",
  typescript: "ts",
  python: "py",
  go: "go",
  rust: "rs",
  java: "java",
  c: "c",
  cpp: "cpp",
  csharp: "cs",
  ruby: "rb",
  php: "php",
  swift: "swift",
  kotlin: "kt",
  html: "html",
  css: "css",
  json: "json",
  yaml: "yml",
  sql: "sql",
  bash: "sh",
  markdown: "md",
};

export function languageExtension(language?: string): string {
  if (!language) return "txt";
  return EXTENSIONS[language.toLowerCase()] ?? "txt";
}

/**
 * Turn a snippet title into a filename-ish token for editor chrome: slugify and
 * append the language extension. "My Server Config" (go) → "my-server-config.go".
 */
export function snippetFilename(title: string, language?: string): string {
  const base =
    title
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "snippet";
  return `${base}.${languageExtension(language)}`;
}
