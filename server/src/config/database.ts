// ============================================================
// SentinelCyber — Database Configuration
// For demo: in-memory seed data. For production: PostgreSQL.
// ============================================================

import { seedUsers, seedHotspots, seedComplaints, seedAlerts, liveMetrics } from '../data/seedData';
import { User, Hotspot, Complaint, Alert } from '../models/types';

class Database {
  private users: User[];
  private hotspots: Hotspot[];
  private complaints: Complaint[];
  private alerts: Alert[];

  constructor() {
    this.users = [...seedUsers];
    this.hotspots = [...seedHotspots];
    this.complaints = [...seedComplaints];
    this.alerts = [...seedAlerts];
    console.log('[DB] In-memory database initialized with seed data');
    console.log(`     → ${this.users.length} users, ${this.hotspots.length} hotspots, ${this.complaints.length} complaints`);
  }

  // User queries
  findUserByBadgeId(badgeId: string): User | undefined {
    return this.users.find((u) => u.badgeId === badgeId);
  }

  findUserById(id: string): User | undefined {
    return this.users.find((u) => u.id === id);
  }

  // Hotspot queries
  getHotspots(filters?: {
    state?: string;
    minRisk?: number;
    crimeCategory?: string;
  }): Hotspot[] {
    let results = this.hotspots.filter((h) => h.isActive);

    if (filters?.state) {
      results = results.filter((h) => h.state.toLowerCase() === filters.state!.toLowerCase());
    }
    if (filters?.minRisk) {
      results = results.filter((h) => h.riskScore >= filters.minRisk!);
    }
    if (filters?.crimeCategory) {
      results = results.filter((h) =>
        h.crimeCluster.includes(filters.crimeCategory as any)
      );
    }

    return results.sort((a, b) => b.riskScore - a.riskScore);
  }

  getHotspotById(id: string): Hotspot | undefined {
    return this.hotspots.find((h) => h.id === id);
  }

  addHotspot(hotspot: Hotspot): void {
    // Add to beginning of array so newest predicted hotspots are prioritized
    this.hotspots.unshift(hotspot);
    console.log(`[DB] Added new predicted hotspot: ${hotspot.locationName} (${hotspot.riskScore}%)`);
  }

  // Complaint queries
  getComplaintsByIds(ids: string[]): Complaint[] {
    return this.complaints.filter((c) => ids.includes(c.id));
  }

  getAllComplaints(): Complaint[] {
    return this.complaints;
  }

  getComplaintById(id: string): Complaint | undefined {
    return this.complaints.find((c) => c.id === id);
  }

  addComplaint(complaint: Complaint): void {
    this.complaints.unshift(complaint);
    liveMetrics.totalComplaintsIngested += 1;
    console.log(`[DB] Ingested new complaint: ${complaint.sourceRef} (₹${complaint.amountDefrauded})`);
  }

  // Alert queries
  getAlerts(): Alert[] {
    return this.alerts;
  }

  addAlert(alert: Alert): void {
    this.alerts.push(alert);
  }

  // Metrics
  getMetrics() {
    return {
      ...liveMetrics,
      highRiskHotspotsIdentified: this.hotspots.filter((h) => h.isActive && h.riskScore >= 70).length,
      activePatrolAlerts: this.alerts.filter((a) => a.dispatchStatus === 'DISPATCHED').length + 3,
    };
  }
}

// Singleton instance
const db = new Database();
export default db;
