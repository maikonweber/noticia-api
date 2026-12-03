export const THEME_STORAGE_KEY = "notice-theme";
export const THEME_EVENT = "notice:theme";

export type ThemePref = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

export const THEME_PREFS: ThemePref[] = ["system", "light", "dark"];

export const THEME_LABEL: Record<ThemePref, string> = {
  system: "Sistema",
  light: "Claro",
  dark: "Escuro",
};

const LIGHT_COLOR = "#eef3ef";
const DARK_COLOR = "#0c1210";

export function isThemePref(value: string | null | undefined): value is ThemePref {
  return value === "light" || value === "dark" || value === "system";
}

export function getSystemTheme(): ResolvedTheme {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function resolveTheme(pref: ThemePref): ResolvedTheme {
  return pref === "system" ? getSystemTheme() : pref;
}

export function readStoredTheme(): ThemePref {
  if (typeof window === "undefined") return "system";
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isThemePref(stored) ? stored : "system";
  } catch {
    return "system";
  }
}

export function readDomTheme(): { pref: ThemePref; resolved: ResolvedTheme } {
  if (typeof document === "undefined") {
    return { pref: "system", resolved: "light" };
  }
  const root = document.documentElement;
  const prefAttr = root.getAttribute("data-theme-pref");
  const resolvedAttr = root.getAttribute("data-theme");
  const pref = isThemePref(prefAttr) ? prefAttr : readStoredTheme();
  const resolved: ResolvedTheme =
    resolvedAttr === "dark" || resolvedAttr === "light"
      ? resolvedAttr
      : resolveTheme(pref);
  return { pref, resolved };
}

function syncThemeColor(pref: ThemePref, resolved: ResolvedTheme) {
  const tags = document.querySelectorAll('meta[name="theme-color"]');
  if (tags.length === 0) {
    const el = document.createElement("meta");
    el.setAttribute("name", "theme-color");
    el.setAttribute("content", resolved === "dark" ? DARK_COLOR : LIGHT_COLOR);
    document.head.appendChild(el);
    return;
  }
  tags.forEach((el) => {
    const media = el.getAttribute("media") || "";
    if (pref === "system") {
      if (media.includes("dark")) el.setAttribute("content", DARK_COLOR);
      else if (media.includes("light")) el.setAttribute("content", LIGHT_COLOR);
      else el.setAttribute("content", resolved === "dark" ? DARK_COLOR : LIGHT_COLOR);
    } else {
      el.setAttribute("content", resolved === "dark" ? DARK_COLOR : LIGHT_COLOR);
    }
  });
}

/** Aplica o tema no <html>, grava a preferência e avisa a UI. */
export function applyTheme(pref: ThemePref) {
  if (typeof document === "undefined") return;
  const resolved = resolveTheme(pref);
  const root = document.documentElement;
  root.setAttribute("data-theme", resolved);
  root.setAttribute("data-theme-pref", pref);
  root.classList.toggle("dark", resolved === "dark");
  root.style.colorScheme = resolved;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, pref);
  } catch {
    /* private mode */
  }
  syncThemeColor(pref, resolved);
  window.dispatchEvent(
    new CustomEvent(THEME_EVENT, { detail: { pref, resolved } }),
  );
}

export function cycleTheme(pref: ThemePref): ThemePref {
  const i = THEME_PREFS.indexOf(pref);
  return THEME_PREFS[(i + 1) % THEME_PREFS.length];
}

/** Script bloqueante para o <head> — evita o flash do tema errado. */
export const THEME_BOOT_SCRIPT =
  '(function(){try{var k="notice-theme";var v=localStorage.getItem(k);if(v!=="light"&&v!=="dark"&&v!=="system")v="system";var d=v==="dark"||(v!=="light"&&window.matchMedia("(prefers-color-scheme: dark)").matches);var t=d?"dark":"light";var r=document.documentElement;r.setAttribute("data-theme",t);r.setAttribute("data-theme-pref",v);r.classList.toggle("dark",d);r.style.colorScheme=t;}catch(e){}})();';
