'use client';

import { 
  createContext, 
  useCallback, 
  useEffect, 
  useMemo, 
  useState, 
  type ReactNode 
} from 'react';
import { useRouter } from 'next/navigation';
import { checkAuth, login, logout, register } from '@/lib/api/auth';
import { type User, type LoginRequest, type RegisterRequest } from '@/types/auth';
import { useToast } from '@/hooks/use-toast';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  error: string | null;
  login: (credentials: LoginRequest) => Promise<boolean>;
  register: (userData: RegisterRequest) => Promise<boolean>;
  logout: () => Promise<boolean>;
  clearError: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const { toast } = useToast();

  // Check if user is authenticated on mount
  const checkUserAuth = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await checkAuth();
      if (response.success && response.data) {
        setUser(response.data);
      } else {
        setUser(null);
      }
    } catch (error) {
      setUser(null);
      setError(error instanceof Error ? error.message : 'Failed to check authentication');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    checkUserAuth();
  }, [checkUserAuth]);

  const handleLogin = async (credentials: LoginRequest): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await login(credentials);
      if (response.success && response.data) {
        setUser(response.data);
        toast({
          title: 'Success',
          description: 'You have been logged in successfully',
        });
        return true;
      } else {
        setError(response.error || 'Login failed');
        toast({
          title: 'Login failed',
          description: response.error || 'Invalid credentials',
          variant: 'destructive',
        });
        return false;
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Login failed';
      setError(errorMessage);
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      });
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (userData: RegisterRequest): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await register(userData);
      if (response.success && response.data) {
        setUser(response.data);
        toast({
          title: 'Success',
          description: 'Your account has been created successfully',
        });
        return true;
      } else {
        setError(response.error || 'Registration failed');
        toast({
          title: 'Registration failed',
          description: response.error || 'Failed to create account',
          variant: 'destructive',
        });
        return false;
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Registration failed';
      setError(errorMessage);
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      });
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async (): Promise<boolean> => {
    setIsLoading(true);
    try {
      const response = await logout();
      if (response.success) {
        setUser(null);
        toast({
          title: 'Success',
          description: 'You have been logged out successfully',
        });
        router.push('/login');
        return true;
      } else {
        setError(response.error || 'Logout failed');
        toast({
          title: 'Logout failed',
          description: response.error || 'Failed to log out',
          variant: 'destructive',
        });
        return false;
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Logout failed';
      setError(errorMessage);
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      });
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const clearError = () => {
    setError(null);
  };

  const contextValue = useMemo(
    () => ({
      user,
      isLoading,
      error,
      login: handleLogin,
      register: handleRegister,
      logout: handleLogout,
      clearError,
    }),
    [user, isLoading, error]
  );

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}
