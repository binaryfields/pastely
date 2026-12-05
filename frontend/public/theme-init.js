// Applies the saved or system theme before first paint (PRD G-5). An external file, so the CSP can
// keep script-src 'self' without 'unsafe-inline'. Keep in sync with src/shared/theme/theme.ts.
(() => {
  let pref = null;
  try {
    pref = localStorage.getItem("pastely.theme");
  } catch {}
  const dark = pref
    ? pref === "dark"
    : !window.matchMedia || window.matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.classList.toggle("dark", dark);
  document.documentElement.style.colorScheme = dark ? "dark" : "light";
})();
