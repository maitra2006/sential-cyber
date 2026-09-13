// ============================================================
// SentinelCyber — Complaint Controller
// ============================================================

import { Response } from 'express';
import { predictionService } from '../services/PredictionService';
import db from '../config/database';
import { AuthenticatedRequest, CreateComplaintRequest } from '../models/types';

export class ComplaintController {
  /**
   * POST /api/v1/complaints
   * Ingests a new complaint and triggers the AI predictive cash-out & tracing engine.
   */
  async createComplaint(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const body = req.body as CreateComplaintRequest;

      // Validation
      if (!body.victimName || !body.state || !body.district || !body.crimeCategory || !body.amountDefrauded) {
        res.status(400).json({
          error: 'VALIDATION_ERROR',
          message: 'Missing required fields: victimName, state, district, crimeCategory, and amountDefrauded are mandatory.',
        });
        return;
      }

      if (body.amountDefrauded <= 0) {
        res.status(400).json({
          error: 'VALIDATION_ERROR',
          message: 'amountDefrauded must be greater than zero.',
        });
        return;
      }

      console.log(`[COMPLAINT] Received complaint filing from ${req.user?.badgeId} (${req.user?.role}): victim ${body.victimName}, category ${body.crimeCategory}`);

      const result = await predictionService.predictAndIngest(body);

      res.status(201).json({
        success: true,
        message: 'Complaint successfully ingested. AI Predictive Cash-Out & Geospatial Analysis complete.',
        data: result,
      });
    } catch (error) {
      console.error('[COMPLAINT] Ingestion error:', error);
      res.status(500).json({
        error: 'PREDICTION_ENGINE_ERROR',
        message: 'Failed to process complaint and generate predictive intelligence.',
      });
    }
  }

  /**
   * GET /api/v1/complaints
   * Returns all complaints.
   */
  getComplaints(_req: AuthenticatedRequest, res: Response): void {
    try {
      const complaints = db.getAllComplaints();
      res.status(200).json({
        success: true,
        data: complaints,
      });
    } catch (error) {
      console.error('[COMPLAINT] Fetch error:', error);
      res.status(500).json({
        error: 'INTERNAL_ERROR',
        message: 'Failed to retrieve complaints.',
      });
    }
  }

  /**
   * GET /api/v1/complaints/:id
   * Returns a specific complaint.
   */
  getComplaintDetail(req: AuthenticatedRequest, res: Response): void {
    try {
      const { id } = req.params;
      const complaint = db.getComplaintById(id);

      if (!complaint) {
        res.status(404).json({
          error: 'NOT_FOUND',
          message: `Complaint with ID ${id} not found.`,
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: complaint,
      });
    } catch (error) {
      console.error('[COMPLAINT] Detail error:', error);
      res.status(500).json({
        error: 'INTERNAL_ERROR',
        message: 'Failed to retrieve complaint detail.',
      });
    }
  }
}

export const complaintController = new ComplaintController();
