import { useState } from 'react';
import { useAuthStore } from '../store/authStore';

export function useAuth() {
  const [isLoading] = useState(false);
  const { profile, setProfile } = useAuthStore();
  const isAuthenticated = !!profile;

  const login = async (email: string, password: string) => {
    // Mock login - accepts any credentials
    if (email && password) {
      // Check if admin email
      const isAdmin = email.toLowerCase().includes('admin') || email === 'admin@streamvault.com';
      
      setProfile({
        id: 'mock-user-' + Date.now(),
        email: email,
        full_name: email.split('@')[0],
        preferred_language: 'en',
        role: isAdmin ? 'admin' : 'user',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
      return;
    }
    throw new Error('Please enter email and password');
  };

  const register = async (email: string, password: string, fullName?: string) => {
    // Mock registration
    if (email && password) {
      setProfile({
        id: 'mock-user-' + Date.now(),
        email: email,
        full_name: fullName || email.split('@')[0],
        preferred_language: 'en',
        role: 'user',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
      return;
    }
    throw new Error('Please enter email and password');
  };

  const logout = async () => {
    setProfile(null);
  };

  return {
    isAuthenticated,
    isLoading,
    profile,
    login,
    register,
    logout,
  };
}
