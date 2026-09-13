// ============================================================
// SentinelCyber — Authentication & RBAC Page (/login)
// Ministry of Home Affairs / I4C
// ============================================================

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Shield,
  Lock,
  KeyRound,
  Fingerprint,
  UserCheck,
  AlertCircle,
  Building2,
  BadgeAlert,
  ArrowRight,
  Eye,
  EyeOff,
  Server,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { UserRole } from '../types';

interface RolePreset {
  role: UserRole;
  title: string;
  badge: string;
  badgeId: string;
  org: string;
  icon: React.ElementType;
}

const ROLE_PRESETS: RolePreset[] = [
  {
    role: 'LEA',
    title: 'Law Enforcement Officer',
    badge: 'State / Local Cyber Cell',
    badgeId: 'LEA-MH-4521',
    org: 'Maharashtra Police Cyber Unit',
    icon: Shield,
  },
  {
    role: 'I4C_ADMIN',
    title: 'I4C Central Administrator',
    badge: 'MHA National Command',
    badgeId: 'I4C-ADMIN-001',
    org: 'Indian Cyber Crime Coordination Centre',
    icon: BadgeAlert,
  },
  {
    role: 'BANK_FI',
    title: 'Bank / FI Nodal Officer',
    badge: 'Financial Fraud Desk',
    badgeId: 'SBI-NOD-1122',
    org: 'State Bank of India — Fraud Cell',
    icon: Building2,
  },
];

export function LoginPage() {
  const navigate = useNavigate();
  const { login, isLoading, error, clearError } = useAuth();

  const [selectedRole, setSelectedRole] = useState<UserRole>('LEA');
  const [badgeId, setBadgeId] = useState('LEA-MH-4521');
  const [password, setPassword] = useState('sentinel@2024');
  const [securityPin, setSecurityPin] = useState('1947');
  const [showPassword, setShowPassword] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleRoleSelect = (preset: RolePreset) => {
    setSelectedRole(preset.role);
    setBadgeId(preset.badgeId);
    setPassword('sentinel@2024');
    setSecurityPin('1947');
    clearError();
    setValidationError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);
    clearError();

    if (!badgeId.trim()) {
      setValidationError('Please enter your Official Badge ID or Official Email.');
      return;
    }
    if (!password) {
      setValidationError('Please enter your portal password.');
      return;
    }
    if (!securityPin.trim()) {
      setValidationError('Please provide your 4-digit Security PIN / MFA token.');
      return;
    }

    try {
      await login({ badgeId, password, securityPin });
      navigate('/dashboard');
    } catch {
      // Error handled by AuthContext
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden bg-grid-pattern bg-grid">
      {/* Decorative ambient gradients */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-sentinel-500/10 blur-[130px] rounded-full pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-cyan-900/15 blur-[120px] rounded-full pointer-events-none" />

      <div className="w-full max-w-4xl relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 bg-slate-900/80 backdrop-blur-2xl border border-sentinel-500/20 rounded-2xl shadow-2xl shadow-black/80 overflow-hidden">
        
        {/* Left Side: Cyber Brand & Threat Briefing */}
        <div className="lg:col-span-5 p-8 flex flex-col justify-between bg-gradient-to-b from-slate-900 via-slate-900/90 to-slate-950 border-b lg:border-b-0 lg:border-r border-sentinel-500/15 relative">
          <div>
            {/* National Emblem & Title Header */}
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-sentinel-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-sentinel-500/20 ring-1 ring-white/20">
                <Shield className="w-7 h-7 text-slate-950 stroke-[2.5]" />
              </div>
              <div>
                <span className="text-[10px] font-mono tracking-widest uppercase text-sentinel-400 font-semibold block">
                  Ministry of Home Affairs
                </span>
                <h1 className="text-xl font-extrabold text-white tracking-tight">
                  Sentinel<span className="text-sentinel-400">Cyber</span>
                </h1>
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed mb-6 font-medium">
              National Predictive Cash-Out & Geospatial Intelligence System. Automated detection and preemptive interdiction of cybercrime financial fraud hotspots across India.
            </p>

            {/* Live Telemetry / System Specs */}
            <div className="space-y-3 bg-slate-950/60 p-4 rounded-xl border border-slate-800 font-mono text-[11px]">
              <div className="flex items-center justify-between text-slate-400">
                <span className="flex items-center gap-1.5">
                  <Server className="w-3.5 h-3.5 text-sentinel-400" />
                  Cluster Status
                </span>
                <span className="text-emerald-400 font-semibold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping inline-block" />
                  OPERATIONAL
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span>Security Protocol</span>
                <span className="text-slate-200">TLS 1.3 / FIPS-140-2</span>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span>Data Ingestion</span>
                <span className="text-sentinel-300">NCRP / CFCFRMS v2.4</span>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-800/80">
            <div className="flex items-center gap-2 text-[11px] text-slate-500">
              <Lock className="w-3.5 h-3.5 text-sentinel-400" />
              <span>Restricted Access: Government Authorized Personnel Only</span>
            </div>
          </div>
        </div>

        {/* Right Side: High-Security Login Form */}
        <div className="lg:col-span-7 p-8 flex flex-col justify-center">
          <div className="mb-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white tracking-wide">Portal Authentication</h2>
              <span className="text-[11px] text-sentinel-400 font-mono bg-sentinel-500/10 px-2.5 py-1 rounded-full border border-sentinel-500/25">
                RBAC Level: Tier-1
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">Select your designated operational role below</p>
          </div>

          {/* Role Selection Badges */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-6">
            {ROLE_PRESETS.map((preset) => {
              const IconComponent = preset.icon;
              const isSelected = selectedRole === preset.role;
              return (
                <button
                  key={preset.role}
                  type="button"
                  onClick={() => handleRoleSelect(preset)}
                  className={`p-3 rounded-xl border text-left transition-all duration-200 flex flex-col justify-between relative group ${
                    isSelected
                      ? 'bg-sentinel-500/15 border-sentinel-400/80 shadow-md shadow-sentinel-500/10 ring-1 ring-sentinel-400/40'
                      : 'bg-slate-950/40 border-slate-800 hover:border-slate-700 hover:bg-slate-900/50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <IconComponent
                      className={`w-4 h-4 ${
                        isSelected ? 'text-sentinel-400' : 'text-slate-500 group-hover:text-slate-300'
                      }`}
                    />
                    {isSelected && (
                      <span className="w-2 h-2 rounded-full bg-sentinel-400 shadow-sm shadow-sentinel-400" />
                    )}
                  </div>
                  <div>
                    <span className="block text-[11px] font-bold text-white leading-tight">
                      {preset.role.replace('_', ' ')}
                    </span>
                    <span className="text-[9px] text-slate-400 block mt-0.5 leading-snug">
                      {preset.badge}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Error Banner */}
          {(validationError || error) && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-950/50 border border-red-500/40 text-red-200 text-xs flex items-start gap-2.5 animate-fadeIn">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <div className="flex-1 leading-relaxed">
                {validationError || error}
              </div>
            </div>
          )}

          {/* Authentication Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Badge ID / Official Email */}
            <div>
              <label className="block text-[11px] font-semibold tracking-wider text-slate-300 uppercase mb-1.5">
                Official Badge ID / Officer Email
              </label>
              <div className="relative">
                <UserCheck className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={badgeId}
                  onChange={(e) => setBadgeId(e.target.value)}
                  placeholder="e.g. LEA-MH-4521 or admin@i4c.gov.in"
                  className="w-full bg-slate-950/70 border border-slate-800 focus:border-sentinel-500 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder:text-slate-600 outline-none transition-colors font-mono"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[11px] font-semibold tracking-wider text-slate-300 uppercase">
                  Portal Password
                </label>
                <span className="text-[10px] text-slate-500">bcrypt protected</span>
              </div>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-slate-950/70 border border-slate-800 focus:border-sentinel-500 rounded-xl pl-10 pr-10 py-2.5 text-xs text-white placeholder:text-slate-600 outline-none transition-colors"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Security PIN / MFA Token */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[11px] font-semibold tracking-wider text-slate-300 uppercase">
                  Security PIN / TOTP Token
                </label>
                <span className="text-[10px] text-sentinel-400 font-mono">Demo: 1947</span>
              </div>
              <div className="relative">
                <Fingerprint className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  maxLength={6}
                  value={securityPin}
                  onChange={(e) => setSecurityPin(e.target.value)}
                  placeholder="4-digit PIN"
                  className="w-full bg-slate-950/70 border border-slate-800 focus:border-sentinel-500 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder:text-slate-600 outline-none transition-colors font-mono tracking-widest"
                  required
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 bg-gradient-to-r from-sentinel-500 to-cyan-500 hover:from-sentinel-400 hover:to-cyan-400 text-slate-950 font-bold py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-sentinel-500/25 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed group cursor-pointer"
            >
              {isLoading ? (
                <>
                  <span className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                  <span>Verifying Credentials & Issuing JWT...</span>
                </>
              ) : (
                <>
                  <span>Authenticate & Establish Secure Session</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Help */}
          <div className="mt-5 p-3 rounded-lg bg-slate-950/50 border border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
            <span className="text-slate-500">Quick Test Credentials:</span>
            <span className="font-mono text-sentinel-400">PW: sentinel@2024 • PIN: 1947</span>
          </div>
        </div>

      </div>
    </div>
  );
}
