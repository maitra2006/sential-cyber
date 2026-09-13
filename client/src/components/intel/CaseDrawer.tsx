// ============================================================
// SentinelCyber — Case Evidence Drawer
// ============================================================

import { useEffect, useState } from 'react';
import {
  X,
  FileText,
  MapPin,
  AlertTriangle,
  Clock,
  User,
  IndianRupee,
  Shield,
  CreditCard,
  Loader2,
} from 'lucide-react';
import { HotspotDetail, CRIME_LABELS } from '../../types';
import { api } from '../../services/api';

interface CaseDrawerProps {
  hotspotId: string | null;
  onClose: () => void;
}

export function CaseDrawer({ hotspotId, onClose }: CaseDrawerProps) {
  const [detail, setDetail] = useState<HotspotDetail | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!hotspotId) {
      setDetail(null);
      return;
    }

    const fetchDetail = async () => {
      setIsLoading(true);
      try {
        const data = await api.getHotspotDetail(hotspotId);
        setDetail(data);
      } catch (err) {
        console.error('Failed to fetch hotspot detail:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDetail();
  }, [hotspotId]);

  if (!hotspotId) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[60]"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="fixed right-0 top-0 h-full w-full max-w-lg z-[70] animate-slide-right">
        <div className="h-full bg-slate-900 border-l border-sentinel-500/20 flex flex-col shadow-2xl shadow-black/40">
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800/80 shrink-0">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-sentinel-400" />
              <h3 className="text-base font-bold text-white">Case Evidence & Documentation</h3>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-slate-800/60 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto">
            {isLoading ? (
              <div className="flex items-center justify-center h-64">
                <Loader2 className="w-6 h-6 text-sentinel-400 animate-spin" />
              </div>
            ) : detail ? (
              <div className="p-5 space-y-5">
                {/* Hotspot Info Card */}
                <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="text-sm font-bold text-white">{detail.locationName}</p>
                      <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {detail.district}, {detail.state}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold font-mono text-red-400">{detail.riskScore}%</p>
                      <p className="text-[10px] text-slate-500 uppercase">Risk Score</p>
                    </div>
                  </div>

                  {/* Risk bar */}
                  <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden mb-3">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${detail.riskScore}%`,
                        backgroundColor: detail.riskScore >= 80 ? '#ef4444' : detail.riskScore >= 60 ? '#f97316' : '#eab308',
                      }}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="flex items-center gap-2 text-slate-400">
                      <Shield className="w-3.5 h-3.5" />
                      <span>Type: <span className="text-white font-medium">{detail.atmBranchType.replace('_', '-')}</span></span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-400">
                      <Clock className="w-3.5 h-3.5" />
                      <span className="font-mono text-slate-300">
                        {new Date(detail.predictedWindowStart).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                        {' – '}
                        {new Date(detail.predictedWindowEnd).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {detail.crimeCluster.map((c) => (
                      <span key={c} className="text-[10px] font-medium bg-sentinel-500/15 text-sentinel-300 px-2 py-0.5 rounded-full border border-sentinel-500/20">
                        {CRIME_LABELS[c]}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Linked Complaints */}
                <div>
                  <h4 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-400" />
                    Linked Complaint Logs ({detail.complaints.length})
                  </h4>

                  {detail.complaints.length === 0 ? (
                    <div className="text-center py-8 bg-slate-800/30 rounded-xl border border-slate-700/30">
                      <FileText className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                      <p className="text-xs text-slate-500">No linked complaints for this hotspot.</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {detail.complaints.map((complaint) => (
                        <div
                          key={complaint.id}
                          className="bg-slate-800/40 rounded-xl p-4 border border-slate-700/40 hover:border-sentinel-500/20 transition-colors"
                        >
                          {/* Complaint Header */}
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-mono text-[11px] text-sentinel-300 font-medium">{complaint.sourceRef}</span>
                            <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${
                              complaint.status === 'ACTIONABLE'
                                ? 'bg-red-500/15 text-red-400 border-red-500/30'
                                : complaint.status === 'UNDER_INVESTIGATION'
                                ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                                : 'bg-slate-700/50 text-slate-400 border-slate-600/50'
                            }`}>
                              {complaint.status.replace('_', ' ')}
                            </span>
                          </div>

                          {/* Details */}
                          <div className="space-y-1.5">
                            <div className="flex items-center gap-2 text-xs">
                              <User className="w-3 h-3 text-slate-500" />
                              <span className="text-slate-400">Victim:</span>
                              <span className="text-white">{complaint.victimName}</span>
                            </div>
                            <div className="flex items-center gap-2 text-xs">
                              <IndianRupee className="w-3 h-3 text-slate-500" />
                              <span className="text-slate-400">Amount:</span>
                              <span className="text-red-400 font-mono font-medium">₹{complaint.amountDefrauded.toLocaleString('en-IN')}</span>
                            </div>
                            <div className="flex items-center gap-2 text-xs">
                              <Shield className="w-3 h-3 text-slate-500" />
                              <span className="text-slate-400">Category:</span>
                              <span className="text-sentinel-300">{CRIME_LABELS[complaint.crimeCategory]}</span>
                            </div>
                            {complaint.suspectAccount && (
                              <div className="flex items-center gap-2 text-xs">
                                <CreditCard className="w-3 h-3 text-slate-500" />
                                <span className="text-slate-400">Suspect A/C:</span>
                                <span className="text-white font-mono">{complaint.suspectAccount}</span>
                              </div>
                            )}
                          </div>

                          {/* Narrative */}
                          <div className="mt-3 p-2.5 bg-slate-900/60 rounded-lg border border-slate-700/30">
                            <p className="text-[11px] text-slate-400 leading-relaxed">{complaint.narrative}</p>
                          </div>

                          {/* Timestamp */}
                          <p className="text-[10px] text-slate-600 mt-2 font-mono">
                            Reported: {new Date(complaint.reportedAt).toLocaleString('en-IN')}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-64">
                <p className="text-sm text-slate-500">Failed to load case details.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
