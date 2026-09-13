// ============================================================
// SentinelCyber — Hotspot Analytics Controller
// ============================================================

import { Response } from 'express';
import { hotspotService } from '../services/HotspotService';
import { AuthenticatedRequest } from '../models/types';

export class HotspotController {
  /**
   * GET /api/v1/analytics/hotspots
   * Returns GeoJSON FeatureCollection with optional filters.
   */
  getHotspots(req: AuthenticatedRequest, res: Response): void {
    try {
      const { state, minRisk, crimeCategory, dateFrom, dateTo } = req.query;

      const geoJSON = hotspotService.getHotspotsGeoJSON({
        state: state as string | undefined,
        minRisk: minRisk ? Number(minRisk) : undefined,
        crimeCategory: crimeCategory as string | undefined,
        dateFrom: dateFrom as string | undefined,
        dateTo: dateTo as string | undefined,
      });

      console.log(
        `[HOTSPOT] Query by ${req.user?.badgeId}: ${geoJSON.features.length} results returned`
      );

      res.status(200).json({
        success: true,
        data: geoJSON,
        meta: {
          totalFeatures: geoJSON.features.length,
          filters: { state, minRisk, crimeCategory, dateFrom, dateTo },
          queriedAt: new Date().toISOString(),
        },
      });
    } catch (error) {
      console.error('[HOTSPOT] Error fetching hotspots:', error);
      res.status(500).json({
        error: 'INTERNAL_ERROR',
        message: 'Failed to retrieve hotspot data.',
      });
    }
  }

  /**
   * GET /api/v1/analytics/hotspots/:id
   * Returns hotspot detail with linked complaints.
   */
  getHotspotDetail(req: AuthenticatedRequest, res: Response): void {
    try {
      const { id } = req.params;
      const detail = hotspotService.getHotspotDetail(id);

      if (!detail) {
        res.status(404).json({
          error: 'NOT_FOUND',
          message: `Hotspot ${id} not found.`,
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: detail,
      });
    } catch (error) {
      console.error('[HOTSPOT] Error fetching detail:', error);
      res.status(500).json({
        error: 'INTERNAL_ERROR',
        message: 'Failed to retrieve hotspot detail.',
      });
    }
  }

  /**
   * GET /api/v1/analytics/metrics
   * Returns live dashboard metrics.
   */
  getMetrics(req: AuthenticatedRequest, res: Response): void {
    try {
      const metrics = hotspotService.getMetrics();
      res.status(200).json({
        success: true,
        data: metrics,
      });
    } catch (error) {
      console.error('[HOTSPOT] Error fetching metrics:', error);
      res.status(500).json({
        error: 'INTERNAL_ERROR',
        message: 'Failed to retrieve metrics.',
      });
    }
  }
}

export const hotspotController = new HotspotController();
