import type { StateStorage } from 'zustand/middleware';

const memoryStorage = new Map<string, string>();

function canUseLocalStorage(): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    const probeKey = '__ml_probe__';
    window.localStorage.setItem(probeKey, '1');
    window.localStorage.removeItem(probeKey);
    return true;
  } catch {
    return false;
  }
}

const localAvailable = canUseLocalStorage();

/**
 * Resilient storage adapter for Zustand persist.
 * Falls back cleanly to in-memory storage inside sandboxed iframes or private
 * preview contexts where localStorage throws SecurityError.
 */
export const safeStorage: StateStorage = {
  getItem: (name: string) => {
    try {
      if (localAvailable) return window.localStorage.getItem(name);
    } catch {
      // Fallback below
    }
    return memoryStorage.get(name) ?? null;
  },
  setItem: (name: string, value: string) => {
    try {
      if (localAvailable) {
        window.localStorage.setItem(name, value);
        return;
      }
    } catch {
      // Fallback below
    }
    memoryStorage.set(name, value);
  },
  removeItem: (name: string) => {
    try {
      if (localAvailable) {
        window.localStorage.removeItem(name);
        return;
      }
    } catch {
      // Fallback below
    }
    memoryStorage.delete(name);
  },
};
