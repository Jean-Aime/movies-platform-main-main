import { useConvexAuth, useMutation, useQuery } from 'convex/react';
import { useAuthActions } from '@convex-dev/auth/react';
import { useEffect } from 'react';
import { api } from '@convex/_generated/api';
import { useAuthStore } from '../store/authStore';
import type { Profile } from '../types';

export function useAuth() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const { signIn, signOut } = useAuthActions();
  const { setProfile } = useAuthStore();
  const rawProfile = useQuery(api.profiles.getMyProfile);

  // Sync profile into Zustand store whenever it changes
  useEffect(() => {
    if (rawProfile) {
      setProfile({
        id: rawProfile._id as string,
        email: rawProfile.email,
        full_name: rawProfile.full_name ?? null,
        avatar_url: rawProfile.avatar_url ?? null,
        role: rawProfile.role,
        preferred_language: rawProfile.preferred_language,
        created_at: new Date(rawProfile._creationTime).toISOString(),
        updated_at: new Date(rawProfile._creationTime).toISOString(),
      } as Profile);
    } else if (!isLoading && !isAuthenticated) {
      setProfile(null);
    }
  }, [rawProfile, isAuthenticated, isLoading, setProfile]);

  const login = async (email: string, password: string) => {
    await signIn('password', { email, password, flow: 'signIn' });
  };

  const register = async (email: string, password: string, fullName?: string) => {
    await signIn('password', {
      email,
      password,
      flow: 'signUp',
      name: fullName,
    });
  };

  const logout = async () => {
    await signOut();
    setProfile(null);
  };

  return {
    isAuthenticated,
    isLoading,
    profile: useAuthStore((s) => s.profile),
    login,
    register,
    logout,
  };
}
