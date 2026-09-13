// ============================================================
// SentinelCyber — Hotspot Analytics Service
// ============================================================

import db from '../config/database';
import { GeoJSONFeatureCollection, GeoJSONFeature, Hotspot } from '../models/types';

export class HotspotService {
  /**
   * Returns hotspots as a GeoJSON FeatureCollection, with optional filters.
   */
  getHotspotsGeoJSON(filters?: {
    state?: string;
    minRisk?: number;
    crimeCategory?: string;
    dateFrom?: string;
    dateTo?: string;
  }): GeoJSONFeatureCollection {
    const hotspots = db.getHotspots({
      state: filters?.state,
      minRisk: filters?.minRisk ? Number(filters.minRisk) : undefined,
      crimeCategory: filters?.crimeCategory,
    });

    // Apply date filter if provided
    let filtered = hotspots;
    if (filters?.dateFrom) {
      const from = new Date(filters.dateFrom).getTime();
      filtered = filtered.filter(
        (h) => new Date(h.predictedWindowStart).getTime() >= from
      );
    }
    if (filters?.dateTo) {
      const to = new Date(filters.dateTo).getTime();
      filtered = filtered.filter(
        (h) => new Date(h.predictedWindowEnd).getTime() <= to
      );
    }

    const features: GeoJSONFeature[] = filtered.map((h) => this.toGeoJSONFeature(h));

    return {
      type: 'FeatureCollection',
      features,
    };
  }

  /**
   * Get a single hotspot with linked complaint details.
   */
  getHotspotDetail(id: string) {
    const hotspot = db.getHotspotById(id);
    if (!hotspot) return null;

    const complaints = db.getComplaintsByIds(hotspot.linkedComplaints);
    return {
      ...hotspot,
      complaints,
    };
  }

  /**
   * Returns live dashboard metrics.
   */
  getMetrics() {
    return db.getMetrics();
  }

  private toGeoJSONFeature(h: Hotspot): GeoJSONFeature {
    return {
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: [h.longitude, h.latitude], // GeoJSON uses [lng, lat]
      },
      properties: {
        id: h.id,
        locationName: h.locationName,
        riskScore: h.riskScore,
        crimeCluster: h.crimeCluster,
        predictedWindowStart: h.predictedWindowStart,
        predictedWindowEnd: h.predictedWindowEnd,
        atmBranchType: h.atmBranchType,
        state: h.state,
        district: h.district,
      },
    };
  }
}

export const hotspotService = new HotspotService();
