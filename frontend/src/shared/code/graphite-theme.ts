import type { ThemeRegistration } from "shiki/core";

/**
 * Graphite code theme. Every token color meets 4.5:1 on the code panel (#0A0A0A).
 * Pink is reserved for likes, so functions use sky blue.
 */
export const graphiteTheme: ThemeRegistration = {
  name: "graphite",
  type: "dark",
  colors: {
    "editor.background": "#0A0A0A",
    "editor.foreground": "#EDEDED",
  },
  tokenColors: [
    { scope: ["comment", "punctuation.definition.comment"], settings: { foreground: "#8A8A8A" } },
    {
      scope: [
        "keyword",
        "storage",
        "storage.type",
        "storage.modifier",
        "keyword.control",
        "keyword.operator.new",
        "keyword.operator.expression",
        "keyword.operator.logical.python",
      ],
      settings: { foreground: "#B98CFF" },
    },
    {
      scope: [
        "string",
        "string.quoted",
        "string.template",
        "punctuation.definition.string",
        "markup.inline.raw",
      ],
      settings: { foreground: "#4ADE80" },
    },
    {
      scope: ["entity.name.function", "support.function", "meta.function-call", "variable.function"],
      settings: { foreground: "#7DD3FC" },
    },
    {
      scope: [
        "entity.name.type",
        "entity.name.class",
        "support.type",
        "support.class",
        "entity.other.inherited-class",
        "storage.type.primitive",
      ],
      settings: { foreground: "#FF9F6B" },
    },
    {
      scope: ["constant.numeric", "constant.language", "constant.character", "support.constant"],
      settings: { foreground: "#FACC15" },
    },
    { scope: ["entity.name.tag", "meta.tag"], settings: { foreground: "#5EB1FF" } },
    { scope: ["entity.other.attribute-name"], settings: { foreground: "#FACC15" } },
    { scope: ["markup.heading", "markup.bold"], settings: { foreground: "#EDEDED", fontStyle: "bold" } },
    { scope: ["markup.inserted"], settings: { foreground: "#4ADE80" } },
    { scope: ["markup.deleted"], settings: { foreground: "#FF8A8A" } },
    { scope: ["invalid"], settings: { foreground: "#FF8A8A" } },
  ],
};

const LIGHT: Record<string, string> = {
  "#8A8A8A": "#6B6B6B",
  "#B98CFF": "#7C3AED",
  "#4ADE80": "#15803D",
  "#7DD3FC": "#0369A1",
  "#FF9F6B": "#C2410C",
  "#FACC15": "#A16207",
  "#5EB1FF": "#1D4ED8",
  "#EDEDED": "#111111",
  "#FF8A8A": "#B91C1C",
};

/** The light counterpart. Every token color meets 4.5:1 on the light code panel (#FAFAFA). */
export const graphiteLightTheme: ThemeRegistration = {
  name: "graphite-light",
  type: "light",
  colors: {
    "editor.background": "#FAFAFA",
    "editor.foreground": "#111111",
  },
  tokenColors: graphiteTheme.tokenColors?.map((rule) => ({
    ...rule,
    settings: {
      ...rule.settings,
      foreground: LIGHT[rule.settings.foreground ?? ""] ?? rule.settings.foreground,
    },
  })),
};
