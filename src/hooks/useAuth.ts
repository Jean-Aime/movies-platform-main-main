import { useState } from 'react';
import { useAuthStore } from '../store/authStore';

export function useAuth() {
  const [isLoading] = useState(false);
  const { profile, setProfile } = useAuthStore();
  const isAuthenticated = !!profile;

  const login = async (email: string, password: string) => {
    const ADMIN_EMAIL = 'info@streamoova.com';
    const ADMIN_PASSWORD = '12@Streamoova34?';

    if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      setProfile({
        id: 'admin-001',
        email: ADMIN_EMAIL,
        full_name: 'Admin',
        preferred_language: 'en',
        role: 'admin',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
      return;
    }
    throw new Error('Invalid email or password.');
  };

  const register = async (_email: string, _password: string, _fullName?: string) => {
    throw new Error('Registration is not available.');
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
