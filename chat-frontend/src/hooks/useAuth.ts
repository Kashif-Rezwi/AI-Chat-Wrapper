'use client';

import { useContext } from 'react';
import { AuthContext } from '@/components/providers/auth-provider';
import { type LoginRequest, type RegisterRequest } from '@/types/auth';

/**
 * Hook to access authentication context
 * 
 * @returns Authentication context values and methods
 */
export function useAuth() {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  const { user, isLoading, error, login, register, logout, clearError } = context;

  /**
   * Check if user is authenticated
   */
  const isAuthenticated = !!user;

  /**
   * Login with credentials
   */
  const loginWithCredentials = async (credentials: LoginRequest) => {
    return await login(credentials);
  };

  /**
   * Register new user
   */
  const registerUser = async (userData: RegisterRequest) => {
    return await register(userData);
  };

  /**
   * Logout current user
   */
  const logoutUser = async () => {
    return await logout();
  };

  return {
    user,
    isLoading,
    error,
    isAuthenticated,
    login: loginWithCredentials,
    register: registerUser,
    logout: logoutUser,
    clearError
  };
}
