import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { DemoUser, UserRole } from '../types/medilink';
import { DEMO_USERS } from '../data/seedData';
import { safeStorage } from './safeStorage';

interface AuthState {
  user: DemoUser | null;
  pendingRedirect: string | null;
  signIn: (email: string, password: string, preferredRole?: UserRole) => DemoUser | null;
  switchRole: (role: UserRole, redirectTo?: string) => void;
  clearPendingRedirect: () => void;
  signOut: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: DEMO_USERS[0], // Starts signed in as Patient for smooth instant exploration
      pendingRedirect: null,
      signIn: (email, password, preferredRole) => {
        const normalized = email.trim().toLowerCase();
        const found =
          DEMO_USERS.find(
            (u) => u.email.toLowerCase() === normalized && u.password === password
          ) ??
          (preferredRole
            ? DEMO_USERS.find((u) => u.role === preferredRole && u.email.toLowerCase() === normalized)
            : undefined);

        if (found) {
          set({ user: found, pendingRedirect: null });
          return found;
        }
        // Allow demo login matching role email regardless of minor password edits
        if (preferredRole) {
          const fallback = DEMO_USERS.find((u) => u.role === preferredRole);
          if (fallback && normalized === fallback.email.toLowerCase()) {
            set({ user: fallback, pendingRedirect: null });
            return fallback;
          }
        }
        return null;
      },
      switchRole: (role, redirectTo) => {
        const next = DEMO_USERS.find((u) => u.role === role) ?? DEMO_USERS[0];
        set({ user: next, pendingRedirect: redirectTo ?? null });
      },
      clearPendingRedirect: () => set({ pendingRedirect: null }),
      signOut: () => set({ user: null, pendingRedirect: null }),
    }),
    {
      name: 'medilink-v3-auth',
      storage: createJSONStorage(() => safeStorage),
      partialize: (state) => ({ user: state.user }),
    }
  )
);
