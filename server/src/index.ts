// ============================================================
// SentinelCyber — Express Server Entry Point
// ============================================================

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';

import authRoutes from './routes/authRoutes';
import hotspotRoutes from './routes/hotspotRoutes';
import alertRoutes from './routes/alertRoutes';
import complaintRoutes from './routes/complaintRoutes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// ── Security Middleware ──────────────────────────────────────
app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json({ limit: '10mb' }));

// ── Request Logging ──────────────────────────────────────────
app.use((req, _res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.path}`);
  next();
});

// ── API Routes ───────────────────────────────────────────────
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/analytics', hotspotRoutes);
app.use('/api/v1/alerts', alertRoutes);
app.use('/api/v1/complaints', complaintRoutes);


// ── Health Check ─────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'operational',
    service: 'SentinelCyber API',
    version: '1.0.0',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// ── 404 Handler ──────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({
    error: 'NOT_FOUND',
    message: 'The requested endpoint does not exist.',
  });
});

// ── Global Error Handler ─────────────────────────────────────
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[FATAL]', err.stack);
  res.status(500).json({
    error: 'INTERNAL_ERROR',
    message: 'An unexpected server error occurred.',
  });
});

// ── Start Server ─────────────────────────────────────────────
app.listen(PORT, () => {
  console.log('');
  console.log('╔══════════════════════════════════════════════════════╗');
  console.log('║   SentinelCyber API Server                          ║');
  console.log('║   Predictive Cash-Out & Intelligence System         ║');
  console.log('║   Ministry of Home Affairs / I4C                    ║');
  console.log('╠══════════════════════════════════════════════════════╣');
  console.log(`║   🚀 Server running on http://localhost:${PORT}        ║`);
  console.log('║   📡 API Base: /api/v1                              ║');
  console.log('║   🔒 Auth: JWT + RBAC                               ║');
  console.log('╚══════════════════════════════════════════════════════╝');
  console.log('');
  console.log('Demo Credentials:');
  console.log('  LEA Officer:  LEA-MH-4521   / sentinel@2024 / PIN: 1947');
  console.log('  I4C Admin:    I4C-ADMIN-001  / sentinel@2024 / PIN: 1947');
  console.log('  Bank FI:      SBI-NOD-1122   / sentinel@2024 / PIN: 1947');
  console.log('');
});

export default app;
