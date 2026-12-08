// Appearance: Light, Dark or Auto (follows the device setting). Auto is the default.
// The student's choice is remembered on the device. index.html applies it before first paint (no flash);
// this module switches it afterwards and lets components react. <html data-theme> always holds the
// theme actually shown ("light" | "dark"), so CSS never needs to know about "auto".
import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark";
export type Appearance = Theme | "auto";

const KEY = "hub.theme.v1"; // keep in sync with the inline script in index.html
const BAR_COLOUR: Record<Theme, string> = { light: "#F5F5F7", dark: "#10161D" };
const listeners = new Set<() => void>();
const media = typeof window !== "undefined" && window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

function stored(): Appearance {
  try {
    const v = localStorage.getItem(KEY);
    return v === "light" || v === "dark" ? v : "auto";
  } catch {
    return "auto";
  }
}

let appearance: Appearance = stored();

const resolve = (a: Appearance): Theme => (a === "auto" ? (media?.matches ? "dark" : "light") : a);
const current = (): Theme => (document.documentElement.dataset.theme === "light" ? "light" : "dark");

function apply() {
  const theme = resolve(appearance);
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", BAR_COLOUR[theme]);
  listeners.forEach((l) => l());
}

// In Auto, follow the device when it switches (e.g. at sunset on phones).
media?.addEventListener?.("change", () => { if (appearance === "auto") apply(); });

export function setAppearance(next: Appearance) {
  appearance = next;
  try {
    if (next === "auto") localStorage.removeItem(KEY); else localStorage.setItem(KEY, next);
  } catch { /* private mode: the choice lasts for this visit only */ }
  apply();
}

/** Kept for callers that switch straight to light or dark. */
export const setTheme = (theme: Theme) => setAppearance(theme);

const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

/** The theme on screen now. */
export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, current);
}

/** The student's setting: light, dark or auto. */
export function useAppearance(): Appearance {
  return useSyncExternalStore(subscribe, () => appearance);
}
