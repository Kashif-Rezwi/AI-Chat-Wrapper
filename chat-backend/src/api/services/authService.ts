// Authentication service - handles user authentication logic
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../../models/User.js';
import config from '../../config/index.js';
import type { User as UserType, LoginRequest, RegisterRequest, AuthResponse } from '../../types/index.js';

/**
 * Hash a password using bcrypt
 */
export async function hashPassword(password: string): Promise<string> {
  const saltRounds = 12;
  return await bcrypt.hash(password, saltRounds);
}

/**
 * Compare a password with its hash
 */
export async function comparePassword(password: string, hashedPassword: string): Promise<boolean> {
  return await bcrypt.compare(password, hashedPassword);
}

/**
 * Generate a JWT token for a user
 */
export function generateToken(userId: string): string {
  return jwt.sign(
    { userId },
    config.jwtSecret as string,
    { expiresIn: '7d' }
  );
}

/**
 * Verify a JWT token and return the user ID
 */
export function verifyToken(token: string): string | null {
  try {
    const decoded = jwt.verify(token, config.jwtSecret as string) as { userId: string };
    return decoded.userId;
  } catch (error) {
    return null;
  }
}

/**
 * Register a new user
 */
export async function registerUser(userData: RegisterRequest): Promise<AuthResponse> {
  try {
    // Check if user already exists
    const existingUser = await User.findOne({ email: userData.email });
    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    // Hash the password
    const hashedPassword = await hashPassword(userData.password);

    // Create new user
    const user = new User({
      email: userData.email,
      password: hashedPassword
    });

    await user.save();

    // Generate token
    const token = generateToken((user._id as any).toString());

    // Return user data (password is automatically excluded by schema)
    const userResponse: UserType = {
      id: (user._id as any).toString(),
      email: user.email,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };

    return {
      user: userResponse,
      token
    };
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Registration failed: ${error.message}`);
    }
    throw new Error('Registration failed');
  }
}

/**
 * Login a user
 */
export async function loginUser(loginData: LoginRequest): Promise<AuthResponse> {
  try {
    // Find user by email
    const user = await User.findOne({ email: loginData.email });
    if (!user) {
      throw new Error('Invalid email or password');
    }

    // Compare password
    const isPasswordValid = await comparePassword(loginData.password, user.password);
    if (!isPasswordValid) {
      throw new Error('Invalid email or password');
    }

    // Generate token
    const token = generateToken((user._id as any).toString());

    // Return user data (password is automatically excluded by schema)
    const userResponse: UserType = {
      id: (user._id as any).toString(),
      email: user.email,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };

    return {
      user: userResponse,
      token
    };
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Login failed: ${error.message}`);
    }
    throw new Error('Login failed');
  }
}

/**
 * Get user by ID
 */
export async function getUserById(userId: string): Promise<UserType | null> {
  try {
    const user = await User.findById(userId);
    if (!user) {
      return null;
    }

    return {
      id: (user._id as any).toString(),
      email: user.email,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };
  } catch (error) {
    return null;
  }
}
