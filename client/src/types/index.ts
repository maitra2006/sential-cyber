// ============================================================
// SentinelCyber — Client Type Definitions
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

export interface AuthUser {
  id: string;
  badgeId: string;
  email: string;
  fullName: string;
  role: UserRole;
  organization: string;
}

export interface LoginCredentials {
  badgeId: string;
  password: string;
  securityPin?: string;
}

export interface HotspotProperties {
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
}

export interface GeoJSONFeature {
  type: 'Feature';
  geometry: {
    type: 'Point';
    coordinates: [number, number]; // [lng, lat]
  };
  properties: HotspotProperties;
}

export interface GeoJSONFeatureCollection {
  type: 'FeatureCollection';
  features: GeoJSONFeature[];
}

export interface LiveMetrics {
  totalComplaintsIngested: number;
  highRiskHotspotsIdentified: number;
  activePatrolAlerts: number;
  fundsBlockedEstimate: number;
}

export interface HotspotFilters {
  state: string;
  crimeCategory: string;
  minRisk: number;
  dateFrom: string;
  dateTo: string;
}

export interface AlertDispatch {
  channel: ChannelType;
  success: boolean;
  timestamp: string;
}

export interface AlertTriggerResponse {
  alertId: string;
  status: AlertStatus;
  dispatches: AlertDispatch[];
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
  status: string;
}

export interface HotspotDetail extends HotspotProperties {
  latitude: number;
  longitude: number;
  linkedComplaints: string[];
  isActive: boolean;
  createdAt: string;
  complaints: Complaint[];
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


export const ROLE_LABELS: Record<UserRole, string> = {
  LEA: 'Law Enforcement Officer',
  I4C_ADMIN: 'I4C Central Administrator',
  BANK_FI: 'Bank / FI Nodal Officer',
};

export const CRIME_LABELS: Record<CrimeCategory, string> = {
  VISHING: 'Vishing',
  AEPS_FRAUD: 'AEPS Fraud',
  OTP_BYPASS: 'OTP Bypass',
  SIM_SWAP: 'SIM Swap',
  PHISHING: 'Phishing',
  UPI_FRAUD: 'UPI Fraud',
  CARD_SKIMMING: 'Card Skimming',
  MONEY_MULE: 'Money Mule',
};

export const STATES = [
  'Maharashtra', 'Delhi', 'Karnataka', 'Tamil Nadu', 'Telangana',
  'Uttar Pradesh', 'West Bengal', 'Gujarat', 'Rajasthan', 'Chandigarh',
  'Madhya Pradesh', 'Bihar', 'Jharkhand', 'Punjab', 'Haryana',
  'Kerala', 'Odisha', 'Andhra Pradesh', 'Assam', 'Uttarakhand', 'Goa',
];
