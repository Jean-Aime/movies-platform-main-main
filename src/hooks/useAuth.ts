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
  
  // Only query profile if authenticated, otherwise return undefined
  const rawProfile = useQuery(
    api.profiles.getMyProfile,
    isAuthenticated ? {} : 'skip'
  );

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
    try {
      await signIn('password', { email, password, flow: 'signIn' });
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  };

  const register = async (email: string, password: string, fullName?: string) => {
    try {
      await signIn('password', {
        email,
        password,
        flow: 'signUp',
        name: fullName,
      });
    } catch (error) {
      console.error('Registration failed:', error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await signOut();
      setProfile(null);
    } catch (error) {
      console.error('Logout failed:', error);
      setProfile(null);
    }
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
