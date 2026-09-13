// ============================================================
// SentinelCyber — Hotspot Analytics Routes
// ============================================================

import { Router } from 'express';
import { hotspotController } from '../controllers/HotspotController';
import { authenticateToken } from '../middleware/authMiddleware';
import { authorize } from '../middleware/rbacMiddleware';

const router = Router();

// All hotspot routes require authentication
router.use(authenticateToken);

// GET /api/v1/analytics/hotspots — All authenticated roles
router.get(
  '/hotspots',
  authorize('LEA', 'I4C_ADMIN', 'BANK_FI'),
  (req, res) => hotspotController.getHotspots(req, res)
);

// GET /api/v1/analytics/hotspots/:id — All authenticated roles
router.get(
  '/hotspots/:id',
  authorize('LEA', 'I4C_ADMIN', 'BANK_FI'),
  (req, res) => hotspotController.getHotspotDetail(req, res)
);

// GET /api/v1/analytics/metrics — All authenticated roles
router.get(
  '/metrics',
  authorize('LEA', 'I4C_ADMIN', 'BANK_FI'),
  (req, res) => hotspotController.getMetrics(req, res)
);

export default router;
