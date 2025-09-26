/**
 * User interface representing authenticated user data
 */
export interface User {
  id: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Login request payload
 */
export interface LoginRequest {
  email: string;
  password: string;
}

/**
 * Registration request payload
 */
export interface RegisterRequest {
  email: string;
  password: string;
}

/**
 * Authentication response from the server
 */
export interface AuthResponse {
  user: User;
  token: string;
}

/**
 * Standard API response format
 */
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

/**
 * Auth state interface
 */
export interface AuthState {
  user: User | null;
  isLoading: boolean;
  error: string | null;
}
