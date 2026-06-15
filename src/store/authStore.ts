import { create } from 'zustand';
import type { Profile } from '../types';

// Thin store — actual auth state comes from ConvexAuthProvider + useConvexAuth
// This store bridges the Convex profile data for use across the app.

interface AuthState {
  profile: Profile | null;
  setProfile: (profile: Profile | null) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  profile: null,
  setProfile: (profile) => set({ profile }),
}));
