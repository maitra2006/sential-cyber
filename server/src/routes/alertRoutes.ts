// ============================================================
// SentinelCyber — Alert Routes
// ============================================================

import { Router } from 'express';
import { alertController } from '../controllers/AlertController';
import { authenticateToken } from '../middleware/authMiddleware';
import { authorize } from '../middleware/rbacMiddleware';

const router = Router();

// All alert routes require authentication
router.use(authenticateToken);

// POST /api/v1/alerts/trigger — LEA and I4C_ADMIN only
router.post(
  '/trigger',
  authorize('LEA', 'I4C_ADMIN'),
  (req, res) => alertController.triggerAlert(req, res)
);

// GET /api/v1/alerts — All authenticated roles
router.get(
  '/',
  authorize('LEA', 'I4C_ADMIN', 'BANK_FI'),
  (req, res) => alertController.getAlerts(req, res)
);

export default router;
