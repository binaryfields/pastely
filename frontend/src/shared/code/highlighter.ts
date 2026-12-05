import { createHighlighterCore, type HighlighterCore, type LanguageInput } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";
import { graphiteLightTheme, graphiteTheme } from "./graphite-theme";

/**
 * The only module that loads Shiki (PRD §7.6). It uses the JavaScript regex engine, so no WASM and
 * no CSP exception is needed. Grammars load on demand, one chunk per language.
 */
const GRAMMARS: Record<string, () => Promise<{ default: LanguageInput }>> = {
  typescript: () => import("shiki/langs/typescript.mjs"),
  tsx: () => import("shiki/langs/tsx.mjs"),
  javascript: () => import("shiki/langs/javascript.mjs"),
  jsx: () => import("shiki/langs/jsx.mjs"),
  python: () => import("shiki/langs/python.mjs"),
  go: () => import("shiki/langs/go.mjs"),
  rust: () => import("shiki/langs/rust.mjs"),
  sql: () => import("shiki/langs/sql.mjs"),
  shellscript: () => import("shiki/langs/shellscript.mjs"),
  json: () => import("shiki/langs/json.mjs"),
  yaml: () => import("shiki/langs/yaml.mjs"),
  toml: () => import("shiki/langs/toml.mjs"),
  html: () => import("shiki/langs/html.mjs"),
  css: () => import("shiki/langs/css.mjs"),
  scss: () => import("shiki/langs/scss.mjs"),
  markdown: () => import("shiki/langs/markdown.mjs"),
  java: () => import("shiki/langs/java.mjs"),
  kotlin: () => import("shiki/langs/kotlin.mjs"),
  swift: () => import("shiki/langs/swift.mjs"),
  c: () => import("shiki/langs/c.mjs"),
  cpp: () => import("shiki/langs/cpp.mjs"),
  csharp: () => import("shiki/langs/csharp.mjs"),
  ruby: () => import("shiki/langs/ruby.mjs"),
  php: () => import("shiki/langs/php.mjs"),
  lua: () => import("shiki/langs/lua.mjs"),
  elixir: () => import("shiki/langs/elixir.mjs"),
  haskell: () => import("shiki/langs/haskell.mjs"),
  dart: () => import("shiki/langs/dart.mjs"),
  zig: () => import("shiki/langs/zig.mjs"),
  dockerfile: () => import("shiki/langs/dockerfile.mjs"),
  graphql: () => import("shiki/langs/graphql.mjs"),
  diff: () => import("shiki/langs/diff.mjs"),
};

export interface HighlightToken {
  content: string;
  color?: string;
  bold?: boolean;
}

let highlighter: Promise<HighlighterCore> | null = null;
const loaded = new Map<string, Promise<void>>();

function getHighlighter(): Promise<HighlighterCore> {
  highlighter ??= createHighlighterCore({
    themes: [graphiteTheme, graphiteLightTheme],
    langs: [],
    engine: createJavaScriptRegexEngine(),
  });
  return highlighter;
}

export function canHighlight(grammar: string | null): grammar is string {
  return grammar !== null && grammar in GRAMMARS;
}

/** Returns one token list per line, or null when the grammar is unknown. */
export async function highlight(
  code: string,
  grammar: string,
  mode: "light" | "dark" = "dark",
): Promise<HighlightToken[][] | null> {
  const load = GRAMMARS[grammar];
  if (!load) return null;
  const core = await getHighlighter();
  let ready = loaded.get(grammar);
  if (!ready) {
    ready = load().then((mod) => core.loadLanguage(mod.default));
    loaded.set(grammar, ready);
  }
  await ready;
  const { tokens } = core.codeToTokens(code, {
    lang: grammar,
    theme: mode === "dark" ? "graphite" : "graphite-light",
  });
  return tokens.map((line) =>
    line.map((token) => ({
      content: token.content,
      color: token.color,
      bold: token.fontStyle !== undefined && token.fontStyle > 0 && (token.fontStyle & 2) === 2,
    })),
  );
}
