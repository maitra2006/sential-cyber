// ============================================================
// SentinelCyber — JWT Authentication Middleware
// ============================================================

import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AuthenticatedRequest, JwtPayload } from '../models/types';

const JWT_SECRET = process.env.JWT_SECRET || 'sentinel-cyber-secret-key-change-in-production-2024';

export function authenticateToken(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;

    if (!token) {
      res.status(401).json({
        error: 'UNAUTHORIZED',
        message: 'Access denied. No authentication token provided.',
      });
      return;
    }

    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;
    req.user = decoded;
    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      res.status(401).json({
        error: 'TOKEN_EXPIRED',
        message: 'Authentication token has expired. Please login again.',
      });
      return;
    }
    if (error instanceof jwt.JsonWebTokenError) {
      res.status(401).json({
        error: 'INVALID_TOKEN',
        message: 'Invalid authentication token.',
      });
      return;
    }
    res.status(500).json({
      error: 'AUTH_ERROR',
      message: 'Authentication processing failed.',
    });
  }
}

export { JWT_SECRET };
