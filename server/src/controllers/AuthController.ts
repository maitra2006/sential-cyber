// ============================================================
// SentinelCyber — Auth Controller
// ============================================================

import { Request, Response } from 'express';
import { authService, AuthError } from '../services/AuthService';
import { LoginRequest } from '../models/types';

export class AuthController {
  async login(req: Request, res: Response): Promise<void> {
    try {
      const { badgeId, password, securityPin } = req.body as LoginRequest;

      // Input validation
      if (!badgeId || !password) {
        res.status(400).json({
          error: 'VALIDATION_ERROR',
          message: 'Badge ID and password are required.',
        });
        return;
      }

      const result = await authService.login({ badgeId, password, securityPin });

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      if (error instanceof AuthError) {
        res.status(error.statusCode).json({
          error: error.errorCode,
          message: error.message,
        });
        return;
      }

      console.error('[AUTH] Unexpected login error:', error);
      res.status(500).json({
        error: 'INTERNAL_ERROR',
        message: 'An unexpected error occurred during authentication.',
      });
    }
  }
}

export const authController = new AuthController();
