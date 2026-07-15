import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { setAuthTokenGetter } from '@workspace/api-client-react';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  role: 'customer' | 'worker' | 'admin';
  avatar?: string | null;
}

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  login: (user: AuthUser, token: string) => void;
  logout: () => void;
  updateUser: (user: Partial<AuthUser>) => void;
}

export const useAuth = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      login: (user, token) => {
        set({ user, token });
        // The api client fetch will use this token via setAuthTokenGetter
      },
      logout: () => {
        set({ user: null, token: null });
      },
      updateUser: (updates) => {
        const current = get().user;
        if (current) {
          set({ user: { ...current, ...updates } });
        }
      },
    }),
    {
      name: 'wn_auth',
      onRehydrateStorage: () => (state) => {
        // Run after rehydration to ensure api client uses the loaded token
        setAuthTokenGetter(() => state?.token || null);
      },
    }
  )
);

// Initial setup for the api client outside react cycle if already hydrated
const currentToken = useAuth.getState().token;
if (currentToken) {
  setAuthTokenGetter(() => useAuth.getState().token);
} else {
  setAuthTokenGetter(() => {
    // Check localStorage fallback if zustand isn't ready
    try {
      const stored = localStorage.getItem('wn_auth');
      if (stored) {
        const parsed = JSON.parse(stored);
        return parsed?.state?.token || null;
      }
    } catch {
      return null;
    }
    return null;
  });
}
