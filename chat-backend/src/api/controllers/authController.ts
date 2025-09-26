// Authentication controller - handles auth-related HTTP requests
import type { Request, Response } from 'express';
import { registerUser, loginUser, getUserById } from '../services/authService.js';
import { validate, registerSchema, loginSchema } from '../../utils/validation.js';
import { asyncHandler } from '../../middleware/errorHandler.js';
import type { RegisterRequest, LoginRequest, AuthenticatedRequest, ApiResponse, AuthResponse } from '../../types/index.js';

/**
 * Register a new user
 * POST /api/auth/register
 */
export const register = asyncHandler(async (req: Request, res: Response<ApiResponse<AuthResponse>>) => {
  // Validate the request data
  const userData: RegisterRequest = validate(registerSchema, req.body);

  // Register the user
  const result = await registerUser(userData);

  res.status(201).json({
    success: true,
    data: result,
    message: 'User registered successfully'
  });
});

/**
 * Login a user
 * POST /api/auth/login
 */
export const login = asyncHandler(async (req: Request, res: Response<ApiResponse<AuthResponse>>) => {
  // Validate the request data
  const loginData: LoginRequest = validate(loginSchema, req.body);

  // Login the user
  const result = await loginUser(loginData);

  res.json({
    success: true,
    data: result,
    message: 'Login successful'
  });
});

/**
 * Get current user profile
 * GET /api/auth/profile
 */
export const getProfile = asyncHandler(async (req: AuthenticatedRequest, res: Response<ApiResponse>) => {
  if (!req.user) {
    res.status(401).json({
      success: false,
      error: 'Not authenticated',
      message: 'Please log in to access your profile'
    });
    return;
  }

  res.json({
    success: true,
    data: req.user,
    message: 'Profile retrieved successfully'
  });
});

/**
 * Logout a user
 * POST /api/auth/logout
 */
export const logout = asyncHandler(async (req: AuthenticatedRequest, res: Response<ApiResponse>) => {
  // Since JWT is stateless, logout is handled client-side by discarding the token
  // This endpoint provides confirmation and can be used for logging/analytics
  res.json({
    success: true,
    message: 'Logged out successfully'
  });
});

/**
 * Get user by ID (for internal use)
 * GET /api/auth/user/:id
 */
export const getUser = asyncHandler(async (req: Request, res: Response<ApiResponse>) => {
  const { id } = req.params;

  if (!id) {
    res.status(400).json({
      success: false,
      error: 'User ID required',
      message: 'Please provide a valid user ID'
    });
    return;
  }

  const user = await getUserById(id);
  if (!user) {
    res.status(404).json({
      success: false,
      error: 'User not found',
      message: 'No user found with the provided ID'
    });
    return;
  }

  res.json({
    success: true,
    data: user,
    message: 'User retrieved successfully'
  });
});
