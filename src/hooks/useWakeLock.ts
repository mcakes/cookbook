import { useEffect, useState } from "react";

const STORAGE_KEY = "cookbook_keep_screen_on";

export const wakeLockSupported = typeof navigator !== "undefined" && "wakeLock" in navigator;

function readPreference(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

/**
 * Keeps the screen awake while `enabled` is on and the page is visible.
 * The browser drops the lock whenever the tab is hidden, so it is re-requested
 * each time the page comes back. The choice is remembered across recipes.
 */
export function useWakeLock() {
  const [enabled, setEnabled] = useState(readPreference);

  useEffect(() => {
    if (!enabled || !wakeLockSupported) return;
    let sentinel: WakeLockSentinel | null = null;
    let cancelled = false;

    const acquire = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const lock = await navigator.wakeLock.request("screen");
        if (cancelled) void lock.release();
        else sentinel = lock;
      } catch {
        // Refused (e.g. low battery): nothing to do, the screen just sleeps as usual.
      }
    };

    void acquire();
    document.addEventListener("visibilitychange", acquire);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", acquire);
      void sentinel?.release();
    };
  }, [enabled]);

  const toggle = () => {
    const next = !enabled;
    setEnabled(next);
    try {
      localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
    } catch {
      // Private mode: the toggle still works for this page.
    }
  };

  return { supported: wakeLockSupported, enabled, toggle };
}
