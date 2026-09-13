// ============================================================
// SentinelCyber — Complaint & AI Ingestion Routes
// ============================================================

import { Router } from 'express';
import { complaintController } from '../controllers/ComplaintController';
import { authenticateToken } from '../middleware/authMiddleware';
import { authorize } from '../middleware/rbacMiddleware';

const router = Router();

// All complaint routes require authenticated officer session
router.use(authenticateToken);

// POST /api/v1/complaints — LEA, I4C_ADMIN, and BANK_FI can ingest fraud complaints
router.post(
  '/',
  authorize('LEA', 'I4C_ADMIN', 'BANK_FI'),
  (req, res) => complaintController.createComplaint(req, res)
);

// GET /api/v1/complaints — All authenticated roles
router.get(
  '/',
  authorize('LEA', 'I4C_ADMIN', 'BANK_FI'),
  (req, res) => complaintController.getComplaints(req, res)
);

// GET /api/v1/complaints/:id — All authenticated roles
router.get(
  '/:id',
  authorize('LEA', 'I4C_ADMIN', 'BANK_FI'),
  (req, res) => complaintController.getComplaintDetail(req, res)
);

export default router;
