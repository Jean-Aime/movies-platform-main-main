import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Profile } from '../types';

interface AuthState {
  profile: Profile | null;
  _hydrated: boolean;
  setProfile: (profile: Profile | null) => void;
  setHydrated: () => void;
}

const VALID_ADMIN_EMAIL = 'info@streamoova.com';

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      profile: null,
      _hydrated: false,
      setProfile: (profile) => set({ profile }),
      setHydrated: () => set({ _hydrated: true }),
    }),
    {
      name: 'auth-storage',
      onRehydrateStorage: () => (state) => {
        // Invalidate any session that is not the real admin
        if (state?.profile && state.profile.email !== VALID_ADMIN_EMAIL) {
          state.setProfile(null);
        }
        state?.setHydrated();
      },
    }
  )
);
