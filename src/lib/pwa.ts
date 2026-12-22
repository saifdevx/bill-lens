import { registerSW } from "virtual:pwa-register";

/** Chromium's install event; not in TypeScript's DOM types yet */
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

interface PwaState {
  /** A new version is installed and waits for the person to tap Update */
  updateReady: boolean;
  /** The browser offers installing, and the person has not said no before */
  canInstall: boolean;
}

const DISMISSED_KEY = "bill-lens:install-dismissed";
const HOUR = 60 * 60 * 1000;

let state: PwaState = { updateReady: false, canInstall: false };
const listeners = new Set<() => void>();
let installEvent: BeforeInstallPromptEvent | null = null;
let updateSW: ((reloadPage?: boolean) => Promise<void>) | null = null;

function update(patch: Partial<PwaState>) {
  state = { ...state, ...patch };
  for (const listener of listeners) listener();
}

export const getPwa = (): PwaState => state;

export function subscribePwa(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function saidNoBefore(): boolean {
  try {
    return localStorage.getItem(DISMISSED_KEY) !== null;
  } catch {
    return false;
  }
}

function rememberNo() {
  try {
    localStorage.setItem(DISMISSED_KEY, "1");
  } catch {
    // Then it may be offered once more on a later visit
  }
}

// Listening from the first moment, because the browser fires this only once per page.
// The browser's own banner is held back: our card appears only after a result, and only once.
window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  if (saidNoBefore()) return;
  installEvent = event as BeforeInstallPromptEvent;
  update({ canInstall: true });
});
window.addEventListener("appinstalled", () => {
  installEvent = null;
  update({ canInstall: false });
});

export async function install() {
  const event = installEvent;
  if (!event) return;
  installEvent = null;
  update({ canInstall: false });
  await event.prompt();
  const { outcome } = await event.userChoice;
  if (outcome === "dismissed") rememberNo();
}

export function declineInstall() {
  installEvent = null;
  rememberNo();
  update({ canInstall: false });
}

/** Registers the service worker once the page has loaded. No-op where it is not supported. */
export function startPwa() {
  if (!("serviceWorker" in navigator)) return;
  updateSW = registerSW({
    onNeedRefresh: () => update({ updateReady: true }),
    onRegisteredSW(_url, registration) {
      if (!registration) return;
      // An installed app can stay open for days: look for a new version at most once an hour
      let lastCheck = Date.now();
      const check = () => {
        if (document.visibilityState !== "visible" || !navigator.onLine || Date.now() - lastCheck < HOUR) return;
        lastCheck = Date.now();
        registration.update().catch(() => undefined);
      };
      document.addEventListener("visibilitychange", check);
      setInterval(check, HOUR);
    },
  });
}

/** Activates the waiting version and reloads into it */
export function applyUpdate() {
  void updateSW?.(true);
}

/** Hides the notice; the new version still starts the next time the app is opened */
export function postponeUpdate() {
  update({ updateReady: false });
}
