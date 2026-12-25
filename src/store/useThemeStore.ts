import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { safeStorage } from './safeStorage';

export type ThemeMode = 'light' | 'night';

interface ThemeState {
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
}

function applyTheme(mode: ThemeMode) {
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', mode);
  }
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      theme: 'light',
      toggleTheme: () => {
        const next: ThemeMode = get().theme === 'light' ? 'night' : 'light';
        applyTheme(next);
        set({ theme: next });
      },
      setTheme: (mode) => {
        applyTheme(mode);
        set({ theme: mode });
      },
    }),
    {
      name: 'medilink-v3-theme',
      storage: createJSONStorage(() => safeStorage),
      onRehydrateStorage: () => (state) => {
        applyTheme(state?.theme ?? 'light');
      },
    }
  )
);
