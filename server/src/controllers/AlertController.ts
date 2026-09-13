// ============================================================
// SentinelCyber — Alert Controller
// ============================================================

import { Response } from 'express';
import { alertService } from '../services/AlertService';
import { AuthenticatedRequest, AlertTriggerRequest } from '../models/types';

export class AlertController {
  /**
   * POST /api/v1/alerts/trigger
   * Triggers multi-channel alert dispatch for a hotspot.
   * Restricted to LEA and I4C_ADMIN roles.
   */
  async triggerAlert(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { hotspotId, channels, message } = req.body as AlertTriggerRequest;

      // Input validation
      if (!hotspotId || !channels || !Array.isArray(channels) || channels.length === 0) {
        res.status(400).json({
          error: 'VALIDATION_ERROR',
          message: 'hotspotId and channels (non-empty array) are required.',
        });
        return;
      }

      const validChannels = ['SMS', 'EMAIL', 'DASHBOARD_PUSH'];
      const invalidChannels = channels.filter((c) => !validChannels.includes(c));
      if (invalidChannels.length > 0) {
        res.status(400).json({
          error: 'VALIDATION_ERROR',
          message: `Invalid channel(s): ${invalidChannels.join(', ')}. Valid: ${validChannels.join(', ')}`,
        });
        return;
      }

      const userId = req.user!.userId;
      const result = await alertService.triggerAlert({ hotspotId, channels, message }, userId);

      res.status(201).json({
        success: true,
        data: result,
      });
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : 'Unknown error';
      console.error('[ALERT] Trigger error:', errMsg);

      if (errMsg.includes('not found')) {
        res.status(404).json({
          error: 'NOT_FOUND',
          message: errMsg,
        });
        return;
      }

      res.status(500).json({
        error: 'INTERNAL_ERROR',
        message: 'Failed to trigger alert dispatch.',
      });
    }
  }

  /**
   * GET /api/v1/alerts
   * Returns all alerts.
   */
  getAlerts(req: AuthenticatedRequest, res: Response): void {
    try {
      const alerts = alertService.getAlerts();
      res.status(200).json({
        success: true,
        data: alerts,
      });
    } catch (error) {
      console.error('[ALERT] Error fetching alerts:', error);
      res.status(500).json({
        error: 'INTERNAL_ERROR',
        message: 'Failed to retrieve alerts.',
      });
    }
  }
}

export const alertController = new AlertController();
