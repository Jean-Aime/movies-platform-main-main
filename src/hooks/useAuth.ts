import { useQuery } from 'convex/react';
import { useState } from 'react';
import { api } from '@convex/_generated/api';
import { useAuthStore } from '../store/authStore';
import type { Profile } from '../types';

export function useAuth() {
  // Temporary: Auth is disabled, return mock state
  const [isLoading] = useState(false);
  const [isAuthenticated] = useState(false);
  const { setProfile } = useAuthStore();

  const login = async (email: string, password: string) => {
    console.log('Auth is temporarily disabled');
    throw new Error('Authentication is temporarily disabled. Please try again later.');
  };

  const register = async (email: string, password: string, fullName?: string) => {
    console.log('Auth is temporarily disabled');
    throw new Error('Authentication is temporarily disabled. Please try again later.');
  };

  const logout = async () => {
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
