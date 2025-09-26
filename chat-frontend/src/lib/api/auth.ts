import { 
  ApiResponse, 
  AuthResponse, 
  LoginRequest, 
  RegisterRequest, 
  User 
} from '@/types/auth';

/**
 * Base API URL from environment variable
 */
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

/**
 * Login function - calls our Next.js API route which handles cookie setting
 */
export async function login(credentials: LoginRequest): Promise<ApiResponse<User>> {
  try {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
      // Needed to include cookies in the request
      credentials: 'include',
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.error || 'Login failed',
        message: data.message,
      };
    }

    const user: User | undefined =
      data?.data?.user || data?.user || (typeof data?.data === 'object' && !('success' in data?.data) ? data?.data : undefined);

    if (!user) {
      return { success: false, error: 'Invalid login response' };
    }

    return { success: true, data: user };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'An unknown error occurred',
    };
  }
}

/**
 * Register function - registers a new user
 */
export async function register(userData: RegisterRequest): Promise<ApiResponse<User>> {
  try {
    const response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
      credentials: 'include',
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.error || 'Registration failed',
        message: data.message,
      };
    }

    const user: User | undefined =
      data?.data?.user || data?.user || (typeof data?.data === 'object' && !('success' in data?.data) ? data?.data : undefined);

    if (!user) {
      return { success: false, error: 'Invalid registration response' };
    }

    return { success: true, data: user };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'An unknown error occurred',
    };
  }
}

/**
 * Get current user profile
 */
export async function getProfile(): Promise<ApiResponse<User>> {
  try {
    const response = await fetch('/api/auth/profile', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.error || 'Failed to get user profile',
        message: data.message,
      };
    }

    const user: User | undefined =
      data?.data?.user || data?.user || (typeof data?.data === 'object' && !('success' in data?.data) ? data?.data : undefined);

    if (!user) {
      return { success: false, error: 'Invalid profile response' };
    }

    return { success: true, data: user };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'An unknown error occurred',
    };
  }
}

/**
 * Logout function - clears auth cookie via API route
 */
export async function logout(): Promise<ApiResponse<void>> {
  try {
    const response = await fetch('/api/auth/logout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
    });

    if (!response.ok) {
      const data = await response.json();
      return {
        success: false,
        error: data.error || 'Logout failed',
        message: data.message,
      };
    }

    return {
      success: true,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'An unknown error occurred',
    };
  }
}

/**
 * Check if user is authenticated
 */
export async function checkAuth(): Promise<ApiResponse<User>> {
  try {
    const response = await getProfile();
    
    if (!response.success) {
      return {
        success: false,
        error: response.error || 'Not authenticated',
      };
    }

    return response;
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'An unknown error occurred',
    };
  }
}
