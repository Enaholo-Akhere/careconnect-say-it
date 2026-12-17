/**
 * Light or dark: "system" follows the phone's setting. The choice is kept in
 * this browser and applied on <html data-theme> (see THEME_SCRIPT, which runs
 * before the first paint so the page never flashes the wrong colours).
 */
export type ThemeChoice = "system" | "light" | "dark";

const KEY = "sayit:theme";
const BAR = { light: "#7f52f5", dark: "#131218" } as const;

/** Runs in <head> before anything is painted. Keep it tiny and dependency-free. */
export const THEME_SCRIPT = `(function(){try{var c=localStorage.getItem("${KEY}");var d=c==="dark"||(c!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.setAttribute("data-theme",d?"dark":"light")}catch(e){}})()`;

export const getTheme = (): ThemeChoice => {
  try {
    const c = localStorage.getItem(KEY);
    return c === "light" || c === "dark" ? c : "system";
  } catch {
    return "system";
  }
};

const systemDark = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-color-scheme: dark)").matches;

/** Light or dark, after resolving "system". */
export const resolvedTheme = (c: ThemeChoice = getTheme()) => (c === "dark" || (c === "system" && systemDark()) ? "dark" : "light");

export const applyTheme = (c: ThemeChoice = getTheme()) => {
  const t = resolvedTheme(c);
  document.documentElement.setAttribute("data-theme", t);
  // The browser bar follows the chosen theme, not just the phone's.
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute("content", BAR[t]));
  window.dispatchEvent(new CustomEvent("sayit:theme"));
};

export const setTheme = (c: ThemeChoice) => {
  try {
    if (c === "system") localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, c);
  } catch {
    // Private mode: works for this visit only.
  }
  applyTheme(c);
};

/** Calls back when the theme changes here, or the phone switches while on "system". */
export const onThemeChange = (cb: () => void) => {
  const mq = matchMedia("(prefers-color-scheme: dark)");
  const system = () => {
    if (getTheme() === "system") applyTheme("system");
  };
  mq.addEventListener("change", system);
  window.addEventListener("sayit:theme", cb);
  return () => {
    mq.removeEventListener("change", system);
    window.removeEventListener("sayit:theme", cb);
  };
};
