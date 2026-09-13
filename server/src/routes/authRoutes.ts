// ============================================================
// SentinelCyber — Auth Routes
// ============================================================

import { Router } from 'express';
import { authController } from '../controllers/AuthController';

const router = Router();

// POST /api/v1/auth/login — Public endpoint
router.post('/login', (req, res) => authController.login(req, res));

export default router;
