// ============================================================
// SentinelCyber — File Complaint & AI Predictive Tracing Page
// Ministry of Home Affairs / I4C
// ============================================================

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import { TopBar } from '../components/layout/TopBar';
import {
  ShieldAlert,
  Send,
  Sparkles,
  MapPin,
  Clock,
  ArrowRight,
  AlertTriangle,
  Building2,
  CreditCard,
  Phone,
  FileText,
  User,
  CheckCircle2,
  Layers,
  Activity,
  Compass,
  Zap,
} from 'lucide-react';
import {
  CreateComplaintRequest,
  ComplaintPredictionResponse,
  CrimeCategory,
  STATES,
  CRIME_LABELS,
} from '../types';
import { api } from '../services/api';

const POPULAR_INDIAN_CITIES = [
  'Mumbai', 'Pune', 'Nagpur', 'Nashik', 'Thane', 'Navi Mumbai', 'Aurangabad',
  'Delhi', 'New Delhi', 'Noida', 'Greater Noida', 'Ghaziabad', 'Gurugram', 'Faridabad',
  'Bengaluru', 'Mysuru', 'Mangaluru', 'Hubli',
  'Hyderabad', 'Warangal', 'Visakhapatnam', 'Vijayawada', 'Tirupati',
  'Chennai', 'Coimbatore', 'Madurai', 'Salem', 'Tiruchirappalli',
  'Kolkata', 'Howrah', 'Siliguri', 'Asansol', 'Durgapur',
  'Ahmedabad', 'Surat', 'Vadodara', 'Rajkot',
  'Jaipur', 'Jodhpur', 'Kota', 'Udaipur', 'Bikaner', 'Ajmer', 'Alwar',
  'Lucknow', 'Kanpur', 'Varanasi', 'Agra', 'Prayagraj', 'Meerut', 'Bareilly', 'Gorakhpur',
  'Bhopal', 'Indore', 'Gwalior', 'Jabalpur', 'Ujjain',
  'Patna', 'Gaya', 'Muzaffarpur', 'Bhagalpur',
  'Ranchi', 'Jamshedpur', 'Dhanbad', 'Jamtara', 'Deoghar',
  'Chandigarh', 'Ludhiana', 'Amritsar', 'Jalandhar', 'Patiala',
  'Kochi', 'Thiruvananthapuram', 'Kozhikode',
  'Bhubaneswar', 'Cuttack', 'Raipur', 'Guwahati', 'Dehradun', 'Panaji', 'Srinagar', 'Jammu'
];

const DEMO_PRESETS: { label: string; data: CreateComplaintRequest }[] = [
  {
    label: 'Pune (OTP Bypass)',
    data: {
      victimName: 'Anil Deshmukh',
      victimPhone: '9822019485',
      victimEmail: 'anil.deshmukh@rediffmail.com',
      city: 'Pune',
      district: 'Pune',
      state: 'Maharashtra',
      crimeCategory: 'OTP_BYPASS',
      amountDefrauded: 240000,
      victimBank: 'Bank of Maharashtra',
      victimAccount: '60124890123',
      suspectAccount: '918872390192',
      suspectIfsc: 'ICIC0000039',
      suspectBank: 'ICICI Bank',
      transactionUtr: 'ICIC2024090300912',
      suspectPhone: '9123485710',
      narrative: 'Victim received message regarding electricity bill disconnection. Tricked into entering OTP on fake Mahavitaran bill portal. Funds debited to suspect ICICI account in Pune.',
    }
  },
  {
    label: 'Mumbai (Vishing Coercion)',
    data: {
      victimName: 'Rameshwar Kulkarni',
      victimPhone: '9820145890',
      victimEmail: 'rameshwar.k@gmail.com',
      city: 'Mumbai',
      district: 'Mumbai Suburban',
      state: 'Maharashtra',
      crimeCategory: 'VISHING',
      amountDefrauded: 385000,
      victimBank: 'State Bank of India',
      victimAccount: '30458912344',
      suspectAccount: '918800123456',
      suspectIfsc: 'HDFC0000240',
      suspectBank: 'HDFC Bank',
      transactionUtr: 'HDFCR52024090300189',
      suspectPhone: '7004128955',
      narrative: 'Caller impersonated senior telecom vigilance officer, claiming victim SIM card was flagged in national security warrant. Victim terrified and coerced into installing QuickSupport. ₹3,85,000 drained via 2 rapid IMPS transfers to mule account.',
    }
  },
  {
    label: 'Noida (Screen Share / Mule)',
    data: {
      victimName: 'Vikas Sharma',
      victimPhone: '9811029384',
      victimEmail: 'vikas.sharma@gmail.com',
      city: 'Noida',
      district: 'Gautam Buddha Nagar',
      state: 'Uttar Pradesh',
      crimeCategory: 'MONEY_MULE',
      amountDefrauded: 450000,
      victimBank: 'Punjab National Bank',
      victimAccount: '081290234812',
      suspectAccount: '501002349182',
      suspectIfsc: 'PUNB0081200',
      suspectBank: 'PNB',
      transactionUtr: 'PUNBN202409038812',
      suspectPhone: '9873019284',
      narrative: 'Work-from-home job scam with Telegram task rewards. Victim made to transfer funds to layered mule account under guise of prepaid merchant commission.',
    }
  },
  {
    label: 'Jamtara (AEPS Biometric)',
    data: {
      victimName: 'Sunita Devi',
      victimPhone: '9431102938',
      victimEmail: 'sunita.devi@outlook.com',
      city: 'Jamtara',
      district: 'Jamtara',
      state: 'Jharkhand',
      crimeCategory: 'AEPS_FRAUD',
      amountDefrauded: 120000,
      victimBank: 'Bank of India',
      victimAccount: '48192039120',
      suspectAccount: '31092837482',
      suspectIfsc: 'BKID0004819',
      suspectBank: 'Bank of India',
      transactionUtr: 'AEPS2024090399812',
      suspectPhone: '8797019283',
      narrative: 'Victim went to local customer service point for pension withdrawal. Operator covertly captured duplicate silicone thumbprint impression. 4 consecutive unauthorized biometric AEPS withdrawals executed within 25 minutes.',
    }
  },
];

export function FileComplaintPage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState<CreateComplaintRequest>(DEMO_PRESETS[0].data);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [predictionResult, setPredictionResult] = useState<ComplaintPredictionResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dispatchSuccess, setDispatchSuccess] = useState(false);
  const [isDispatching, setIsDispatching] = useState(false);

  const updateField = (key: keyof CreateComplaintRequest, value: string | number) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const loadPreset = (preset: CreateComplaintRequest) => {
    setFormData(preset);
    setError(null);
    setPredictionResult(null);
    setDispatchSuccess(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setPredictionResult(null);
    setDispatchSuccess(false);

    if (!formData.victimName.trim() || !formData.amountDefrauded) {
      setError('Please provide the victim name and amount defrauded.');
      return;
    }

    if (!formData.city?.trim()) {
      setError('Please provide the City / Town / Locality where the crime/withdrawal is centered.');
      return;
    }

    setIsAnalyzing(true);

    try {
      // Execute complaint ingestion and AI prediction engine
      const response = await api.fileComplaint(formData);
      setPredictionResult(response);
    } catch (err) {
      console.error('Failed to process complaint:', err);
      setError(err instanceof Error ? err.message : 'AI Prediction Engine failed to process complaint.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDispatchPatrol = async () => {
    if (!predictionResult) return;
    setIsDispatching(true);
    try {
      await api.triggerAlert(predictionResult.prediction.hotspotId, ['SMS', 'EMAIL', 'DASHBOARD_PUSH']);
      setDispatchSuccess(true);
    } catch (err) {
      console.error('Failed to dispatch alert:', err);
    } finally {
      setIsDispatching(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950">
      <TopBar
        title="Incident Ingestion & AI Predictive Tracing"
        subtitle="Ingest cyber fraud complaints, predict physical cash-out hotspots & trace mule money trails"
      />

      <div className="p-6 flex-1 flex flex-col space-y-6 max-w-[1500px] w-full mx-auto">
        {/* Scenario Presets & Quick Test Bar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-900/60 p-4 rounded-xl border border-sentinel-500/10">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-400" />
            <span className="text-xs font-semibold text-slate-300">Quick Test City Presets:</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {DEMO_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => loadPreset(preset.data)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700 transition-colors"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Error Banner */}
        {error && (
          <div className="p-4 rounded-xl bg-red-950/40 border border-red-500/40 text-red-200 text-xs flex items-center gap-3">
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* AI Predictive Result Dossier (Displays after submission) */}
        {predictionResult && (
          <div className="bg-slate-900/90 border-2 border-sentinel-500/40 rounded-2xl p-6 shadow-2xl shadow-sentinel-500/10 animate-fade-in space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-800">
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-sentinel-500 to-cyan-400 flex items-center justify-center text-slate-950 font-bold shadow-lg shadow-sentinel-500/20">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-sentinel-400 bg-sentinel-500/15 px-2 py-0.5 rounded border border-sentinel-500/30">
                      {predictionResult.complaint.sourceRef}
                    </span>
                    <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> AI Predictive Analysis Complete
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-white mt-1">
                    Preemptive Cash-Out & Geospatial Interdiction Dossier
                  </h2>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    navigate(
                      `/dashboard?focus=${predictionResult.prediction.hotspotId}&lat=${predictionResult.prediction.latitude}&lng=${predictionResult.prediction.longitude}`
                    )
                  }
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700 transition-colors"
                >
                  <Compass className="w-4 h-4 text-sentinel-400" />
                  View on GIS Heatmap
                </button>

                {dispatchSuccess ? (
                  <span className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-xs font-bold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    Patrol Alert Dispatched
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleDispatchPatrol}
                    disabled={isDispatching}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 text-white font-bold text-xs shadow-lg shadow-red-600/25 transition-all disabled:opacity-50"
                  >
                    {isDispatching ? (
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                    Dispatch Immediate Patrol Alert
                  </button>
                )}
              </div>
            </div>

            {/* Key Metrics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Risk Score */}
              <div className="bg-slate-950/60 p-4 rounded-xl border border-red-500/30">
                <p className="text-[11px] font-medium text-slate-400 uppercase">Cash-Out Probability</p>
                <p className="text-3xl font-extrabold text-red-400 font-mono mt-1">
                  {predictionResult.prediction.riskScore}%
                </p>
                <p className="text-[10px] text-red-300 font-semibold mt-1">
                  CRITICAL THREAT LEVEL
                </p>
              </div>

              {/* Target City & Location */}
              <div className="bg-slate-950/60 p-4 rounded-xl border border-sentinel-500/30 ring-1 ring-sentinel-500/20">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-medium text-slate-400 uppercase">Predicted Cash-Out City</p>
                  <span className="text-[10px] bg-sentinel-500/20 text-sentinel-300 px-2 py-0.5 rounded font-mono font-bold">
                    {predictionResult.prediction.city || predictionResult.complaint.city || 'Identified City'}
                  </span>
                </div>
                <p className="text-xs font-bold text-white mt-1 leading-snug">
                  {predictionResult.prediction.predictedLocationName}
                </p>
                <p className="text-[10px] text-sentinel-400 font-mono mt-1 flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  {predictionResult.prediction.latitude}° N, {predictionResult.prediction.longitude}° E
                </p>
              </div>

              {/* Predicted Time Window */}
              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800">
                <p className="text-[11px] font-medium text-slate-400 uppercase">Target Interdiction Window</p>
                <p className="text-xs font-bold text-amber-400 font-mono mt-1">
                  {new Date(predictionResult.prediction.predictedWindowStart).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                  {' – '}
                  {new Date(predictionResult.prediction.predictedWindowEnd).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                </p>
                <p className="text-[10px] text-slate-500 mt-1 flex items-center gap-1">
                  <Clock className="w-3 h-3" /> High withdrawal velocity window
                </p>
              </div>

              {/* Identified Syndicate */}
              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800">
                <p className="text-[11px] font-medium text-slate-400 uppercase">Attributed Syndicate Cluster</p>
                <p className="text-xs font-bold text-slate-200 mt-1 leading-tight">
                  {predictionResult.prediction.syndicateCluster}
                </p>
                <p className="text-[10px] text-sentinel-400 mt-1">
                  Confidence: {predictionResult.prediction.confidenceScore}%
                </p>
              </div>
            </div>

            {/* Interactive City Geospatial Map Preview */}
            <div className="bg-slate-950/80 rounded-xl p-4 border border-sentinel-500/20 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Compass className="w-4 h-4 text-sentinel-400" />
                  <span className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                    Geospatial Location Map — {predictionResult.prediction.city || predictionResult.complaint.city} ({predictionResult.prediction.state})
                  </span>
                </div>
                <span className="text-[11px] text-sentinel-400 font-mono">
                  Coordinates: [{predictionResult.prediction.latitude}, {predictionResult.prediction.longitude}]
                </span>
              </div>

              <div className="h-64 rounded-xl overflow-hidden border border-slate-800 relative">
                <MapContainer
                  center={[predictionResult.prediction.latitude, predictionResult.prediction.longitude]}
                  zoom={13}
                  className="w-full h-full"
                  style={{ background: '#090e17' }}
                  zoomControl={false}
                >
                  <TileLayer
                    attribution='&copy; <a href="https://carto.com/">CARTO</a>'
                    url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                  />
                  <CircleMarker
                    center={[predictionResult.prediction.latitude, predictionResult.prediction.longitude]}
                    radius={14}
                    pathOptions={{
                      color: '#22d3ee',
                      fillColor: '#ef4444',
                      fillOpacity: 0.7,
                      weight: 3,
                    }}
                  >
                    <Popup>
                      <div className="p-1 text-slate-900">
                        <p className="text-xs font-bold text-slate-950">{predictionResult.prediction.predictedLocationName}</p>
                        <p className="text-[11px] text-red-600 font-bold mt-0.5">Risk: {predictionResult.prediction.riskScore}%</p>
                        <p className="text-[10px] text-slate-600">City: {predictionResult.prediction.city}</p>
                      </div>
                    </Popup>
                  </CircleMarker>
                </MapContainer>
              </div>
            </div>

            {/* Financial Multi-Hop Fund Flow Visualizer */}
            <div className="bg-slate-950/70 rounded-xl p-5 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                  <Layers className="w-4 h-4 text-sentinel-400" />
                  Multi-Hop Financial Transaction Trace Graph
                </h3>
                <span className="text-[10px] text-slate-500 font-mono">Automated Ledger Correlation</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {predictionResult.prediction.transactionHops.map((hop) => (
                  <div
                    key={hop.hopNumber}
                    className="bg-slate-900/80 p-4 rounded-xl border border-slate-800 relative overflow-hidden flex flex-col justify-between"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded bg-slate-800 text-sentinel-300">
                        HOP #{hop.hopNumber}
                      </span>
                      <span
                        className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                          hop.status === 'COMPLETED'
                            ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                            : 'bg-red-500/15 text-red-400 border border-red-500/30 animate-pulse'
                        }`}
                      >
                        {hop.status === 'COMPLETED' ? 'EXECUTED' : 'INTERCEPTION POINT'}
                      </span>
                    </div>

                    <div className="space-y-1.5 text-xs">
                      <div>
                        <span className="text-[10px] text-slate-500 uppercase block">Source Entity</span>
                        <p className="font-medium text-white truncate">{hop.fromEntity}</p>
                      </div>
                      <div className="flex items-center justify-center py-1">
                        <ArrowRight className="w-4 h-4 text-sentinel-500" />
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 uppercase block">Destination Entity</span>
                        <p className="font-medium text-slate-200 truncate">{hop.toEntity}</p>
                      </div>
                    </div>

                    <div className="mt-3 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono">
                      <span className="text-slate-400">₹{hop.amount.toLocaleString('en-IN')}</span>
                      <span className="text-slate-500 truncate max-w-[120px]">{hop.accountOrRef}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recommended Preemptive Actions */}
            <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 space-y-2">
              <p className="text-[11px] font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-red-400" />
                AI Generated Preemptive Directives:
              </p>
              <ul className="space-y-1.5">
                {predictionResult.prediction.recommendedActions.map((act, i) => (
                  <li key={i} className="text-xs text-slate-300 flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-sentinel-400 mt-1.5 shrink-0" />
                    <span>{act}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Complaint Filing Form */}
        <form onSubmit={handleSubmit} className="bg-slate-900/60 rounded-2xl border border-sentinel-500/15 p-6 space-y-6">
          <div className="border-b border-slate-800 pb-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-sentinel-400" />
              Cyber Fraud Incident Ingestion Form
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Data entered below will be processed by SentinelCyber's AI Threat Matrix to pinpoint the ATM cash-out hotspot in your target city.
            </p>
          </div>

          {/* Section 1: Complainant / Victim Details */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <User className="w-4 h-4 text-sentinel-400" />
              1. Complainant / Victim & Location Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">
                  Victim Full Name *
                </label>
                <input
                  type="text"
                  value={formData.victimName}
                  onChange={(e) => updateField('victimName', e.target.value)}
                  placeholder="e.g. Rameshwar Kulkarni"
                  className="w-full bg-slate-950/70 border border-slate-800 focus:border-sentinel-500 rounded-xl px-3 py-2 text-xs text-white outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">
                  Victim Mobile Number *
                </label>
                <input
                  type="tel"
                  value={formData.victimPhone}
                  onChange={(e) => updateField('victimPhone', e.target.value)}
                  placeholder="10-digit mobile"
                  className="w-full bg-slate-950/70 border border-slate-800 focus:border-sentinel-500 rounded-xl px-3 py-2 text-xs text-white outline-none font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">
                  Victim Email Address
                </label>
                <input
                  type="email"
                  value={formData.victimEmail || ''}
                  onChange={(e) => updateField('victimEmail', e.target.value)}
                  placeholder="optional"
                  className="w-full bg-slate-950/70 border border-slate-800 focus:border-sentinel-500 rounded-xl px-3 py-2 text-xs text-white outline-none"
                />
              </div>

              {/* City Input with Datalist */}
              <div>
                <label className="block text-[11px] font-semibold text-sentinel-300 uppercase mb-1 flex items-center justify-between">
                  <span>City / Town / Locality *</span>
                  <span className="text-[10px] text-sentinel-400 lowercase font-normal">targeted cash-out city</span>
                </label>
                <input
                  type="text"
                  list="indian-cities-list"
                  value={formData.city || ''}
                  onChange={(e) => updateField('city', e.target.value)}
                  placeholder="e.g. Pune, Mumbai, Noida, Jaipur..."
                  className="w-full bg-slate-950/90 border border-sentinel-500/50 focus:border-sentinel-400 rounded-xl px-3 py-2 text-xs text-white outline-none font-semibold ring-1 ring-sentinel-500/20"
                  required
                />
                <datalist id="indian-cities-list">
                  {POPULAR_INDIAN_CITIES.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">
                  District *
                </label>
                <input
                  type="text"
                  value={formData.district}
                  onChange={(e) => updateField('district', e.target.value)}
                  placeholder="e.g. Pune, Central Delhi, Thane..."
                  className="w-full bg-slate-950/70 border border-slate-800 focus:border-sentinel-500 rounded-xl px-3 py-2 text-xs text-white outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">
                  State / UT *
                </label>
                <select
                  value={formData.state}
                  onChange={(e) => updateField('state', e.target.value)}
                  className="w-full bg-slate-950/70 border border-slate-800 focus:border-sentinel-500 rounded-xl px-3 py-2 text-xs text-white outline-none"
                  required
                >
                  {STATES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">
                  Victim Bank Name
                </label>
                <input
                  type="text"
                  value={formData.victimBank || ''}
                  onChange={(e) => updateField('victimBank', e.target.value)}
                  placeholder="e.g. State Bank of India"
                  className="w-full bg-slate-950/70 border border-slate-800 focus:border-sentinel-500 rounded-xl px-3 py-2 text-xs text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">
                  Victim Account Number
                </label>
                <input
                  type="text"
                  value={formData.victimAccount || ''}
                  onChange={(e) => updateField('victimAccount', e.target.value)}
                  placeholder="Victim Savings/Current A/C"
                  className="w-full bg-slate-950/70 border border-slate-800 focus:border-sentinel-500 rounded-xl px-3 py-2 text-xs text-white outline-none font-mono"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Financial Fraud Classification & Transaction Trace */}
          <div className="space-y-3 pt-4 border-t border-slate-800">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <CreditCard className="w-4 h-4 text-sentinel-400" />
              2. Financial Fraud Trace & Mule Parameters
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">
                  Crime Category *
                </label>
                <select
                  value={formData.crimeCategory}
                  onChange={(e) => updateField('crimeCategory', e.target.value as CrimeCategory)}
                  className="w-full bg-slate-950/70 border border-slate-800 focus:border-sentinel-500 rounded-xl px-3 py-2 text-xs text-white outline-none"
                  required
                >
                  {Object.entries(CRIME_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">
                  Defrauded Amount (₹) *
                </label>
                <input
                  type="number"
                  value={formData.amountDefrauded}
                  onChange={(e) => updateField('amountDefrauded', Number(e.target.value))}
                  placeholder="e.g. 385000"
                  className="w-full bg-slate-950/70 border border-slate-800 focus:border-sentinel-500 rounded-xl px-3 py-2 text-xs text-white outline-none font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">
                  Suspect / Mule Account Number
                </label>
                <input
                  type="text"
                  value={formData.suspectAccount || ''}
                  onChange={(e) => updateField('suspectAccount', e.target.value)}
                  placeholder="e.g. 918800123456"
                  className="w-full bg-slate-950/70 border border-slate-800 focus:border-sentinel-500 rounded-xl px-3 py-2 text-xs text-white outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">
                  Suspect Bank IFSC Code
                </label>
                <input
                  type="text"
                  value={formData.suspectIfsc || ''}
                  onChange={(e) => updateField('suspectIfsc', e.target.value.toUpperCase())}
                  placeholder="e.g. HDFC0000240"
                  className="w-full bg-slate-950/70 border border-slate-800 focus:border-sentinel-500 rounded-xl px-3 py-2 text-xs text-white outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">
                  Suspect Beneficiary Bank
                </label>
                <input
                  type="text"
                  value={formData.suspectBank || ''}
                  onChange={(e) => updateField('suspectBank', e.target.value)}
                  placeholder="e.g. HDFC Bank, ICICI Bank, SBI..."
                  className="w-full bg-slate-950/70 border border-slate-800 focus:border-sentinel-500 rounded-xl px-3 py-2 text-xs text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">
                  Transaction UTR / Reference ID
                </label>
                <input
                  type="text"
                  value={formData.transactionUtr || ''}
                  onChange={(e) => updateField('transactionUtr', e.target.value)}
                  placeholder="e.g. HDFCR52024090300189"
                  className="w-full bg-slate-950/70 border border-slate-800 focus:border-sentinel-500 rounded-xl px-3 py-2 text-xs text-white outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">
                  Suspect Caller / Mobile Number
                </label>
                <input
                  type="text"
                  value={formData.suspectPhone || ''}
                  onChange={(e) => updateField('suspectPhone', e.target.value)}
                  placeholder="e.g. 7004128955"
                  className="w-full bg-slate-950/70 border border-slate-800 focus:border-sentinel-500 rounded-xl px-3 py-2 text-xs text-white outline-none font-mono"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Modus Operandi & Narrative */}
          <div className="space-y-3 pt-4 border-t border-slate-800">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-sentinel-400" />
              3. Incident Narrative & Modus Operandi
            </h3>

            <div>
              <textarea
                rows={3}
                value={formData.narrative}
                onChange={(e) => updateField('narrative', e.target.value)}
                placeholder="Describe how the fraud occurred, impersonation tactics, remote apps used, etc."
                className="w-full bg-slate-950/70 border border-slate-800 focus:border-sentinel-500 rounded-xl p-3 text-xs text-white outline-none leading-relaxed"
                required
              />
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isAnalyzing}
              className="w-full bg-gradient-to-r from-sentinel-500 via-cyan-500 to-teal-400 hover:from-sentinel-400 hover:to-teal-300 text-slate-950 font-bold py-3.5 px-6 rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-sentinel-500/25 transition-all disabled:opacity-50 cursor-pointer"
            >
              {isAnalyzing ? (
                <>
                  <Activity className="w-4 h-4 animate-spin text-slate-950" />
                  <span>Sentinel AI Engine Projecting Cash-Out Point in {formData.city || 'City'}...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Submit Complaint & Pinpoint Predicted Cash-Out Hotspot in {formData.city || 'Target City'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
