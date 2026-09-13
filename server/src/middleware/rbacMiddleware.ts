// ============================================================
// SentinelCyber — Role-Based Access Control Middleware
// ============================================================

import { Response, NextFunction } from 'express';
import { AuthenticatedRequest, UserRole } from '../models/types';

/**
 * Factory function that creates RBAC middleware.
 * Usage: authorize('LEA', 'I4C_ADMIN') — only those roles get through.
 */
export function authorize(...allowedRoles: UserRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    try {
      if (!req.user) {
        res.status(401).json({
          error: 'UNAUTHORIZED',
          message: 'Authentication required before authorization check.',
        });
        return;
      }

      if (!allowedRoles.includes(req.user.role)) {
        console.warn(
          `[RBAC] Access denied for user ${req.user.badgeId} (role: ${req.user.role}). Required: ${allowedRoles.join(', ')}`
        );
        res.status(403).json({
          error: 'FORBIDDEN',
          message: `Access denied. Required role(s): ${allowedRoles.join(', ')}. Your role: ${req.user.role}.`,
        });
        return;
      }

      next();
    } catch (error) {
      res.status(500).json({
        error: 'RBAC_ERROR',
        message: 'Authorization processing failed.',
      });
    }
  };
}
