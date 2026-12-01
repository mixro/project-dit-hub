// "Install the app" support for phones and tablets.
//
// - Android (Chrome, Edge, Samsung Internet): the browser fires `beforeinstallprompt` when the site is
//   installable; we keep it and show the system install dialog when the student taps "Install".
// - iPhone / iPad (Safari): there is no install API, so "Install" shows the two steps to add it from the Share menu.
// - Other mobile browsers: "Install" explains where the option usually is in the browser menu.
//
// The banner never shows on desktop, inside the installed app, after the app is installed
// (`appinstalled`, or `getInstalledRelatedApps` where supported), or for 30 days after "Not now".
import { useSyncExternalStore } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export type InstallPlatform = "android" | "ios" | "other";

export interface InstallState {
  /** Phone or tablet (touch screen, not a desktop). */
  mobile: boolean;
  /** Opened from the home screen, or installed on this device. */
  installed: boolean;
  /** The browser offered its own install dialog. */
  canPrompt: boolean;
  dismissed: boolean;
  platform: InstallPlatform;
}

const DISMISS_KEY = "hub.install.dismissed.v1";
const INSTALLED_KEY = "hub.install.installed.v1";
const DISMISS_DAYS = 30;

const listeners = new Set<() => void>();
let deferred: BeforeInstallPromptEvent | null = null;

const mq = (q: string) => typeof window !== "undefined" && !!window.matchMedia && window.matchMedia(q).matches;

function detectPlatform(): InstallPlatform {
  const ua = navigator.userAgent;
  // iPadOS 13+ reports itself as a Mac; a Mac with a touch screen is an iPad.
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return "ios";
  if (/Android/.test(ua)) return "android";
  return "other";
}

function isStandalone(): boolean {
  return mq("(display-mode: standalone)") || mq("(display-mode: fullscreen)") || mq("(display-mode: minimal-ui)")
    || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

/** Phones and tablets only: a touch-first screen up to iPad Pro size. Desktops and laptops never see the banner. */
function isMobileOrTablet(platform: InstallPlatform): boolean {
  if (platform === "ios" || platform === "android") return true;
  return mq("(pointer: coarse)") && mq("(hover: none)") && mq("(max-width: 1366px)");
}

function read(key: string): string | null {
  try { return localStorage.getItem(key); } catch { return null; }
}
function write(key: string, value: string | null) {
  try { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, value); } catch { /* private mode */ }
}

function dismissedNow(): boolean {
  const t = Number(read(DISMISS_KEY));
  return !!t && Date.now() - t < DISMISS_DAYS * 24 * 60 * 60 * 1000;
}

const platform: InstallPlatform = typeof navigator !== "undefined" ? detectPlatform() : "other";

let state: InstallState = {
  mobile: typeof window !== "undefined" && isMobileOrTablet(platform),
  installed: typeof window !== "undefined" && (isStandalone() || read(INSTALLED_KEY) === "1"),
  canPrompt: false,
  dismissed: typeof window !== "undefined" && dismissedNow(),
  platform,
};

function set(patch: Partial<InstallState>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

if (typeof window !== "undefined") {
  // Chrome fires this only while the app is NOT installed; keep it for our own button.
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferred = e as BeforeInstallPromptEvent;
    // Offered again means it is not installed any more (e.g. the student removed it): forget the old flag.
    if (read(INSTALLED_KEY) === "1" && !isStandalone()) { write(INSTALLED_KEY, null); set({ installed: false }); }
    set({ canPrompt: true });
  });
  window.addEventListener("appinstalled", () => {
    deferred = null;
    write(INSTALLED_KEY, "1");
    set({ installed: true, canPrompt: false });
  });
  // Where supported (Chrome on Android), ask whether this site is already installed on the device.
  const nav = navigator as Navigator & { getInstalledRelatedApps?: () => Promise<unknown[]> };
  nav.getInstalledRelatedApps?.()
    .then((apps) => { if (apps.length > 0) set({ installed: true }); })
    .catch(() => { /* not supported: rely on the other signals */ });
  // A service worker is part of what makes the site installable; it also gives an offline fallback page.
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    window.addEventListener("load", () => { navigator.serviceWorker.register("/sw.js").catch(() => { /* install still works on most browsers */ }); });
  }
}

export function useInstall(): InstallState {
  return useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, () => state);
}

/** Shows the browser's install dialog when it offered one. Returns false when the student must use the browser menu. */
export async function promptInstall(): Promise<"accepted" | "dismissed" | "unavailable"> {
  if (!deferred) return "unavailable";
  const e = deferred;
  deferred = null; // a prompt event can be used only once
  set({ canPrompt: false });
  await e.prompt();
  const { outcome } = await e.userChoice;
  if (outcome === "accepted") { write(INSTALLED_KEY, "1"); set({ installed: true }); }
  return outcome;
}

export function dismissInstall() {
  write(DISMISS_KEY, String(Date.now()));
  set({ dismissed: true });
}
