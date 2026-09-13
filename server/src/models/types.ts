// ============================================================
// SentinelCyber — Shared Type Definitions (Server)
// ============================================================

export type UserRole = 'LEA' | 'I4C_ADMIN' | 'BANK_FI';

export type CrimeCategory =
  | 'VISHING'
  | 'AEPS_FRAUD'
  | 'OTP_BYPASS'
  | 'SIM_SWAP'
  | 'PHISHING'
  | 'UPI_FRAUD'
  | 'CARD_SKIMMING'
  | 'MONEY_MULE';

export type AtmBranchType = 'ATM' | 'BRANCH' | 'MICRO_ATM' | 'CSP' | 'POS';
export type AlertStatus = 'PENDING' | 'DISPATCHED' | 'ACKNOWLEDGED' | 'ACTED_UPON' | 'EXPIRED';
export type ChannelType = 'SMS' | 'EMAIL' | 'DASHBOARD_PUSH';
export type ComplaintStatus = 'NEW' | 'UNDER_INVESTIGATION' | 'ACTIONABLE' | 'RESOLVED' | 'CLOSED';

export interface User {
  id: string;
  badgeId: string;
  email: string;
  fullName: string;
  passwordHash: string;
  securityPinHash?: string;
  role: UserRole;
  organization: string;
  state?: string;
  district?: string;
  isActive: boolean;
  lastLoginAt?: string;
  failedLoginAttempts: number;
  createdAt: string;
}

export interface Complaint {
  id: string;
  sourceRef: string;
  victimName: string;
  crimeCategory: CrimeCategory;
  amountDefrauded: number;
  suspectAccount?: string;
  suspectIfsc?: string;
  narrative: string;
  city?: string;
  state: string;
  district: string;
  reportedAt: string;
  status: ComplaintStatus;
}

export interface Hotspot {
  id: string;
  locationName: string;
  latitude: number;
  longitude: number;
  riskScore: number;
  crimeCluster: CrimeCategory[];
  predictedWindowStart: string;
  predictedWindowEnd: string;
  atmBranchType: AtmBranchType;
  city?: string;
  state: string;
  district: string;
  linkedComplaints: string[];
  isActive: boolean;
  createdAt: string;
}

export interface Alert {
  id: string;
  hotspotId: string;
  triggeredBy: string;
  channelsDispatched: ChannelType[];
  dispatchStatus: AlertStatus;
  dispatchResponse: Record<string, unknown>;
  createdAt: string;
}

export interface GeoJSONFeature {
  type: 'Feature';
  geometry: {
    type: 'Point';
    coordinates: [number, number]; // [lng, lat]
  };
  properties: {
    id: string;
    locationName: string;
    riskScore: number;
    crimeCluster: CrimeCategory[];
    predictedWindowStart: string;
    predictedWindowEnd: string;
    atmBranchType: AtmBranchType;
    city?: string;
    state: string;
    district: string;
  };
}

export interface GeoJSONFeatureCollection {
  type: 'FeatureCollection';
  features: GeoJSONFeature[];
}

export interface LoginRequest {
  badgeId: string;
  password: string;
  securityPin?: string;
}

export interface LoginResponse {
  token: string;
  user: {
    id: string;
    badgeId: string;
    email: string;
    fullName: string;
    role: UserRole;
    organization: string;
  };
}

export interface AlertTriggerRequest {
  hotspotId: string;
  channels: ChannelType[];
  message?: string;
}

export interface AlertTriggerResponse {
  alertId: string;
  status: AlertStatus;
  dispatches: {
    channel: ChannelType;
    success: boolean;
    timestamp: string;
  }[];
}

export interface JwtPayload {
  userId: string;
  badgeId: string;
  role: UserRole;
  iat?: number;
  exp?: number;
}

export interface TransactionHop {
  hopNumber: number;
  fromEntity: string;
  toEntity: string;
  amount: number;
  bankName?: string;
  accountOrRef: string;
  status: 'COMPLETED' | 'BLOCKED' | 'PREDICTED_INTERCEPTION';
  timestamp: string;
}

export interface CreateComplaintRequest {
  victimName: string;
  victimPhone: string;
  victimEmail?: string;
  city?: string;
  state: string;
  district: string;
  crimeCategory: CrimeCategory;
  amountDefrauded: number;
  victimBank?: string;
  victimAccount?: string;
  suspectAccount?: string;
  suspectIfsc?: string;
  suspectBank?: string;
  transactionUtr?: string;
  suspectPhone?: string;
  narrative: string;
  incidentDateTime?: string;
}

export interface ComplaintPredictionResponse {
  complaint: Complaint;
  prediction: {
    hotspotId: string;
    riskScore: number;
    predictedLocationName: string;
    atmBranchType: AtmBranchType;
    latitude: number;
    longitude: number;
    city?: string;
    district: string;
    state: string;
    predictedWindowStart: string;
    predictedWindowEnd: string;
    syndicateCluster: string;
    confidenceScore: number;
    recommendedActions: string[];
    transactionHops: TransactionHop[];
  };
}

// Express Request augmentation
import { Request } from 'express';

export interface AuthenticatedRequest extends Request {
  user?: JwtPayload;
}

