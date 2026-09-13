// ============================================================
// SentinelCyber — Authentication Service
// ============================================================

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import db from '../config/database';
import { LoginRequest, LoginResponse, JwtPayload } from '../models/types';
import { JWT_SECRET } from '../middleware/authMiddleware';

const TOKEN_EXPIRY = '8h';

export class AuthService {
  /**
   * Authenticates user credentials and issues JWT token.
   * @throws Error with descriptive messages for each failure case.
   */
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    const { badgeId, password, securityPin } = credentials;

    // Find user by badge ID
    const user = db.findUserByBadgeId(badgeId);

    if (!user) {
      throw new AuthError(401, 'INVALID_CREDENTIALS', 'Invalid Badge ID or password.');
    }

    // Check if account is active
    if (!user.isActive) {
      throw new AuthError(403, 'ACCOUNT_DISABLED', 'Account has been disabled. Contact your administrator.');
    }

    // Check failed login attempts (lockout after 5)
    if (user.failedLoginAttempts >= 5) {
      throw new AuthError(429, 'ACCOUNT_LOCKED', 'Account locked due to too many failed attempts. Contact I4C admin.');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      user.failedLoginAttempts += 1;
      throw new AuthError(401, 'INVALID_CREDENTIALS', 'Invalid Badge ID or password.');
    }

    // Verify security PIN if provided and user has one set
    if (user.securityPinHash && securityPin) {
      const isPinValid = await bcrypt.compare(securityPin, user.securityPinHash);
      if (!isPinValid) {
        throw new AuthError(401, 'INVALID_PIN', 'Security PIN verification failed.');
      }
    }

    // Reset failed attempts on successful login
    user.failedLoginAttempts = 0;
    user.lastLoginAt = new Date().toISOString();

    // Generate JWT
    const payload: JwtPayload = {
      userId: user.id,
      badgeId: user.badgeId,
      role: user.role,
    };

    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: TOKEN_EXPIRY });

    console.log(`[AUTH] Successful login: ${user.badgeId} (${user.role}) from ${user.organization}`);

    return {
      token,
      user: {
        id: user.id,
        badgeId: user.badgeId,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        organization: user.organization,
      },
    };
  }
}

// Custom error class for auth failures
export class AuthError extends Error {
  statusCode: number;
  errorCode: string;

  constructor(statusCode: number, errorCode: string, message: string) {
    super(message);
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.name = 'AuthError';
  }
}

export const authService = new AuthService();
