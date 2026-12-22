export type Theme = "light" | "dark";

/** index.html reads the same key before the first paint, so keep them in step */
const STORAGE_KEY = "bill-lens:theme";
/** The browser's bar colour: the page background of each theme */
const BAR_COLOR: Record<Theme, string> = { light: "#FAF8F3", dark: "#06140D" };

const root = document.documentElement;
const systemDark = window.matchMedia("(prefers-color-scheme: dark)");
const listeners = new Set<() => void>();

function savedTheme(): Theme | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === "light" || saved === "dark" ? saved : null;
  } catch {
    return null;
  }
}

let current: Theme = root.dataset.theme === "dark" ? "dark" : "light";

function apply(theme: Theme) {
  current = theme;
  root.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", BAR_COLOR[theme]);
  for (const listener of listeners) listener();
}

// Until the person chooses, the app follows the system setting, also when it changes
systemDark.addEventListener("change", (event) => {
  if (savedTheme() === null) apply(event.matches ? "dark" : "light");
});

export const getTheme = (): Theme => current;

export function subscribeTheme(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setTheme(theme: Theme) {
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // The choice still applies to this visit
  }
  apply(theme);
}
