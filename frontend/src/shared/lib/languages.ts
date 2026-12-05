/**
 * The frontend owns the language list (PRD §7.7). The backend accepts any string up to 50 characters,
 * so unknown values from the API are displayed verbatim and rendered as plain text.
 * Colors come from the Graphite palette and all meet 4.5:1 on the black ground, because rows print
 * the language name in its color.
 */
export interface Language {
  id: string;
  label: string;
  ext: string;
  /** Shiki grammar id; null renders plain text. */
  shiki: string | null;
  color: string;
}

export const OTHER_COLOR = "#8F8F8F";

export const LANGUAGES: Language[] = [
  { id: "plaintext", label: "Plain text", ext: "txt", shiki: null, color: OTHER_COLOR },
  { id: "typescript", label: "TypeScript", ext: "ts", shiki: "typescript", color: "#B98CFF" },
  { id: "tsx", label: "TSX", ext: "tsx", shiki: "tsx", color: "#B98CFF" },
  { id: "javascript", label: "JavaScript", ext: "js", shiki: "javascript", color: "#F5D76E" },
  { id: "jsx", label: "JSX", ext: "jsx", shiki: "jsx", color: "#F5D76E" },
  { id: "python", label: "Python", ext: "py", shiki: "python", color: "#FACC15" },
  { id: "go", label: "Go", ext: "go", shiki: "go", color: "#4FD1C5" },
  { id: "rust", label: "Rust", ext: "rs", shiki: "rust", color: "#FF9F6B" },
  { id: "sql", label: "SQL", ext: "sql", shiki: "sql", color: "#5EB1FF" },
  { id: "shell", label: "Shell", ext: "sh", shiki: "shellscript", color: "#4ADE80" },
  { id: "json", label: "JSON", ext: "json", shiki: "json", color: "#D4D4D4" },
  { id: "yaml", label: "YAML", ext: "yaml", shiki: "yaml", color: "#E5C07B" },
  { id: "toml", label: "TOML", ext: "toml", shiki: "toml", color: "#FCA5A5" },
  { id: "html", label: "HTML", ext: "html", shiki: "html", color: "#FF8A65" },
  { id: "css", label: "CSS", ext: "css", shiki: "css", color: "#60A5FA" },
  { id: "scss", label: "SCSS", ext: "scss", shiki: "scss", color: "#C084FC" },
  { id: "markdown", label: "Markdown", ext: "md", shiki: "markdown", color: "#D4D4D4" },
  { id: "java", label: "Java", ext: "java", shiki: "java", color: "#FB923C" },
  { id: "kotlin", label: "Kotlin", ext: "kt", shiki: "kotlin", color: "#A78BFA" },
  { id: "swift", label: "Swift", ext: "swift", shiki: "swift", color: "#FDBA74" },
  { id: "c", label: "C", ext: "c", shiki: "c", color: "#94A3B8" },
  { id: "cpp", label: "C++", ext: "cpp", shiki: "cpp", color: "#7DD3FC" },
  { id: "csharp", label: "C#", ext: "cs", shiki: "csharp", color: "#86EFAC" },
  { id: "ruby", label: "Ruby", ext: "rb", shiki: "ruby", color: "#F87171" },
  { id: "php", label: "PHP", ext: "php", shiki: "php", color: "#A5B4FC" },
  { id: "lua", label: "Lua", ext: "lua", shiki: "lua", color: "#818CF8" },
  { id: "elixir", label: "Elixir", ext: "ex", shiki: "elixir", color: "#C4B5FD" },
  { id: "haskell", label: "Haskell", ext: "hs", shiki: "haskell", color: "#DDD6FE" },
  { id: "dart", label: "Dart", ext: "dart", shiki: "dart", color: "#67E8F9" },
  { id: "zig", label: "Zig", ext: "zig", shiki: "zig", color: "#FCD34D" },
  { id: "dockerfile", label: "Dockerfile", ext: "dockerfile", shiki: "dockerfile", color: "#38BDF8" },
  { id: "graphql", label: "GraphQL", ext: "graphql", shiki: "graphql", color: "#F0ABFC" },
  { id: "diff", label: "Diff", ext: "diff", shiki: "diff", color: "#A3E635" },
];

const BY_ID = new Map(LANGUAGES.map((language) => [language.id, language]));

/** Resolves an API language value, tolerating case differences and unknown values. */
export function languageInfo(value: string): Language {
  const known = BY_ID.get(value.trim().toLowerCase());
  if (known) return known;
  const label = value.trim() === "" ? "Plain text" : value.trim();
  return { id: value, label, ext: "txt", shiki: null, color: OTHER_COLOR };
}
