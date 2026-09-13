// ============================================================
// SentinelCyber — API Service Layer
// ============================================================

import {
  LoginCredentials,
  AuthUser,
  GeoJSONFeatureCollection,
  LiveMetrics,
  HotspotFilters,
  AlertTriggerResponse,
  ChannelType,
  HotspotDetail,
  CreateComplaintRequest,
  ComplaintPredictionResponse,
  Complaint,
} from '../types';

const API_BASE = '/api/v1';

class ApiService {
  private token: string | null = null;

  setToken(token: string | null) {
    this.token = token;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new ApiError(response.status, data.error || 'UNKNOWN_ERROR', data.message || 'Request failed');
    }

    return data;
  }

  // ── Auth ─────────────────────────────────────────────────
  async login(credentials: LoginCredentials): Promise<{ token: string; user: AuthUser }> {
    const response = await this.request<{ success: boolean; data: { token: string; user: AuthUser } }>(
      '/auth/login',
      {
        method: 'POST',
        body: JSON.stringify(credentials),
      }
    );
    return response.data;
  }

  // ── Analytics ────────────────────────────────────────────
  async getHotspots(filters?: Partial<HotspotFilters>): Promise<GeoJSONFeatureCollection> {
    const params = new URLSearchParams();
    if (filters?.state) params.set('state', filters.state);
    if (filters?.crimeCategory) params.set('crimeCategory', filters.crimeCategory);
    if (filters?.minRisk) params.set('minRisk', String(filters.minRisk));
    if (filters?.dateFrom) params.set('dateFrom', filters.dateFrom);
    if (filters?.dateTo) params.set('dateTo', filters.dateTo);

    const query = params.toString();
    const response = await this.request<{ success: boolean; data: GeoJSONFeatureCollection }>(
      `/analytics/hotspots${query ? `?${query}` : ''}`
    );
    return response.data;
  }

  async getHotspotDetail(id: string): Promise<HotspotDetail> {
    const response = await this.request<{ success: boolean; data: HotspotDetail }>(
      `/analytics/hotspots/${id}`
    );
    return response.data;
  }

  async getMetrics(): Promise<LiveMetrics> {
    const response = await this.request<{ success: boolean; data: LiveMetrics }>(
      '/analytics/metrics'
    );
    return response.data;
  }

  // ── Alerts ───────────────────────────────────────────────
  async triggerAlert(
    hotspotId: string,
    channels: ChannelType[],
    message?: string
  ): Promise<AlertTriggerResponse> {
    const response = await this.request<{ success: boolean; data: AlertTriggerResponse }>(
      '/alerts/trigger',
      {
        method: 'POST',
        body: JSON.stringify({ hotspotId, channels, message }),
      }
    );
    return response.data;
  }

  // ── Complaints & AI Ingestion ────────────────────────────
  async fileComplaint(
    complaintData: CreateComplaintRequest
  ): Promise<ComplaintPredictionResponse> {
    const response = await this.request<{
      success: boolean;
      message: string;
      data: ComplaintPredictionResponse;
    }>('/complaints', {
      method: 'POST',
      body: JSON.stringify(complaintData),
    });
    return response.data;
  }

  async getComplaints(): Promise<Complaint[]> {
    const response = await this.request<{ success: boolean; data: Complaint[] }>(
      '/complaints'
    );
    return response.data;
  }
}

export class ApiError extends Error {
  status: number;
  errorCode: string;

  constructor(status: number, errorCode: string, message: string) {
    super(message);
    this.status = status;
    this.errorCode = errorCode;
    this.name = 'ApiError';
  }
}

export const api = new ApiService();
