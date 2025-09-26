// Input validation schemas using Zod
import { z } from 'zod';

// Validate a single chat message
export const messageSchema = z.object({
  role: z.enum(['user', 'assistant', 'system']),
  content: z.string().min(1, 'Message content cannot be empty').max(5000, 'Message too long'),
});

// Validate the entire chat request
export const chatRequestSchema = z.object({
  messages: z
    .array(messageSchema)
    .min(1, 'At least one message is required')
    .max(20, 'Too many messages'),
  temperature: z.number().min(0).max(1).optional(),
  maxTokens: z.number().min(1).max(2000).optional(),
});

// Authentication validation schemas
export const registerSchema = z.object({
  email: z.string()
    .email('Please enter a valid email address')
    .min(1, 'Email is required')
    .max(255, 'Email too long'),
  password: z.string()
    .min(6, 'Password must be at least 6 characters long')
    .max(100, 'Password too long')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Password must contain at least one lowercase letter, one uppercase letter, and one number')
});

export const loginSchema = z.object({
  email: z.string()
    .email('Please enter a valid email address')
    .min(1, 'Email is required'),
  password: z.string()
    .min(1, 'Password is required')
});

// System prompt validation schema
export const systemPromptSchema = z.object({
  systemPrompt: z.string()
    .min(1, 'System prompt is required')
    .max(2000, 'System prompt too long (max 2000 characters)')
    .trim()
});

// Helper function to validate data against a schema
export function validate(schema: z.ZodSchema, data: unknown) {
  try {
    return schema.parse(data);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const messages = error.errors.map(err => `${err.path.join('.')}: ${err.message}`);
      throw new Error(`Validation failed: ${messages.join(', ')}`);
    }
    throw error;
  }
}
