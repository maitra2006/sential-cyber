// ============================================================
// SentinelCyber — Intel Reports Table
// ============================================================

import { useState } from 'react';
import {
  Send,
  Eye,
  AlertTriangle,
  Clock,
  MapPin,
  Loader2,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import {
  GeoJSONFeature,
  CRIME_LABELS,
  ChannelType,
  AlertTriggerResponse,
} from '../../types';
import { api } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';

interface IntelTableProps {
  features: GeoJSONFeature[];
  onViewCase: (featureId: string) => void;
}

function getRiskBadge(score: number) {
  if (score >= 80) return { label: 'CRITICAL', classes: 'bg-red-500/15 text-red-400 border-red-500/30' };
  if (score >= 60) return { label: 'HIGH', classes: 'bg-orange-500/15 text-orange-400 border-orange-500/30' };
  if (score >= 40) return { label: 'MODERATE', classes: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30' };
  return { label: 'LOW', classes: 'bg-green-500/15 text-green-400 border-green-500/30' };
}

function getRecommendedAction(score: number): string {
  if (score >= 80) return 'Deploy Patrol + Freeze Account via CFCFRMS';
  if (score >= 60) return 'Deploy Patrol Unit';
  if (score >= 40) return 'Monitor & Verify';
  return 'Low Priority — Continue Surveillance';
}

export function IntelTable({ features, onViewCase }: IntelTableProps) {
  const { user } = useAuth();
  const [dispatchingId, setDispatchingId] = useState<string | null>(null);
  const [dispatchResults, setDispatchResults] = useState<Record<string, AlertTriggerResponse>>({});

  const canDispatch = user?.role === 'LEA' || user?.role === 'I4C_ADMIN';

  const handleDispatch = async (hotspotId: string) => {
    if (!canDispatch) return;
    setDispatchingId(hotspotId);
    try {
      const channels: ChannelType[] = ['SMS', 'EMAIL', 'DASHBOARD_PUSH'];
      const result = await api.triggerAlert(hotspotId, channels);
      setDispatchResults((prev) => ({ ...prev, [hotspotId]: result }));
    } catch (err) {
      console.error('Dispatch failed:', err);
    } finally {
      setDispatchingId(null);
    }
  };

  return (
    <div className="bg-slate-900/60 border border-sentinel-500/10 rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-800/80">
              <th className="text-left px-4 py-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Incident ID</th>
              <th className="text-left px-4 py-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Predicted Location</th>
              <th className="text-left px-4 py-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Type</th>
              <th className="text-center px-4 py-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Risk</th>
              <th className="text-left px-4 py-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Time Window</th>
              <th className="text-left px-4 py-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Patterns</th>
              <th className="text-left px-4 py-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Recommended Action</th>
              <th className="text-center px-4 py-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody>
            {features.map((feature, idx) => {
              const p = feature.properties;
              const risk = getRiskBadge(p.riskScore);
              const dispatched = dispatchResults[p.id];
              const isDispatching = dispatchingId === p.id;

              return (
                <tr
                  key={p.id}
                  className={`border-b border-slate-800/40 hover:bg-slate-800/30 transition-colors ${
                    idx % 2 === 0 ? 'bg-slate-900/30' : ''
                  }`}
                >
                  {/* Incident ID */}
                  <td className="px-4 py-3">
                    <span className="font-mono text-xs text-sentinel-300">{p.id.toUpperCase()}</span>
                  </td>

                  {/* Location */}
                  <td className="px-4 py-3">
                    <div className="flex items-start gap-2">
                      <MapPin className="w-3.5 h-3.5 text-slate-500 mt-0.5 shrink-0" />
                      <div>
                        <p className="text-xs font-medium text-white leading-tight">{p.locationName}</p>
                        <p className="text-[10px] text-slate-500">{p.district}, {p.state}</p>
                      </div>
                    </div>
                  </td>

                  {/* Type */}
                  <td className="px-4 py-3">
                    <span className="text-[10px] font-medium bg-slate-800/80 text-slate-300 px-2 py-0.5 rounded border border-slate-700/50">
                      {p.atmBranchType.replace('_', '-')}
                    </span>
                  </td>

                  {/* Risk Score */}
                  <td className="px-4 py-3 text-center">
                    <div className="inline-flex flex-col items-center gap-1">
                      <span className="text-sm font-bold font-mono text-white">{p.riskScore}%</span>
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${risk.classes}`}>
                        {risk.label}
                      </span>
                    </div>
                  </td>

                  {/* Time Window */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-500" />
                      <span className="text-[11px] text-slate-300 font-mono">
                        {new Date(p.predictedWindowStart).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                        {' – '}
                        {new Date(p.predictedWindowEnd).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </td>

                  {/* Crime Patterns */}
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {p.crimeCluster.slice(0, 2).map((c) => (
                        <span key={c} className="text-[9px] bg-sentinel-500/10 text-sentinel-300 px-1.5 py-0.5 rounded border border-sentinel-500/20">
                          {CRIME_LABELS[c]}
                        </span>
                      ))}
                      {p.crimeCluster.length > 2 && (
                        <span className="text-[9px] text-slate-500">+{p.crimeCluster.length - 2}</span>
                      )}
                    </div>
                  </td>

                  {/* Recommended Action */}
                  <td className="px-4 py-3">
                    <div className="flex items-start gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-500 mt-0.5 shrink-0" />
                      <span className="text-[11px] text-slate-300 leading-tight">{getRecommendedAction(p.riskScore)}</span>
                    </div>
                  </td>

                  {/* Actions */}
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        onClick={() => onViewCase(p.id)}
                        className="p-1.5 rounded-md hover:bg-slate-700/50 text-slate-400 hover:text-white transition-colors"
                        title="View Case"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      {dispatched ? (
                        <span className="flex items-center gap-1 text-[10px] text-green-400 font-medium px-2 py-1 bg-green-500/10 rounded-md border border-green-500/20">
                          <CheckCircle2 className="w-3 h-3" /> Sent
                        </span>
                      ) : (
                        <button
                          onClick={() => handleDispatch(p.id)}
                          disabled={!canDispatch || isDispatching}
                          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[11px] font-medium transition-all duration-200 ${
                            canDispatch
                              ? 'bg-sentinel-500/15 text-sentinel-300 border border-sentinel-500/30 hover:bg-sentinel-500/25 hover:shadow-lg hover:shadow-sentinel-500/10'
                              : 'bg-slate-800/40 text-slate-600 border border-slate-700/30 cursor-not-allowed'
                          }`}
                          title={canDispatch ? 'Dispatch Alert' : 'Requires LEA or I4C Admin role'}
                        >
                          {isDispatching ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Send className="w-3.5 h-3.5" />
                          )}
                          Dispatch
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {features.length === 0 && (
        <div className="text-center py-12">
          <AlertTriangle className="w-10 h-10 text-slate-600 mx-auto mb-3" />
          <p className="text-sm text-slate-500">No intelligence items match current filters.</p>
        </div>
      )}
    </div>
  );
}
