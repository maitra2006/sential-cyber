// ============================================================
// SentinelCyber — Live Metrics Bar
// ============================================================

import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  MapPin,
  Bell,
  IndianRupee,
  TrendingUp,
} from 'lucide-react';
import { LiveMetrics } from '../../types';
import { api } from '../../services/api';

interface MetricCardProps {
  icon: React.ElementType;
  label: string;
  value: string;
  subtext: string;
  color: string;
  glowColor: string;
}

function MetricCard({ icon: Icon, label, value, subtext, color, glowColor }: MetricCardProps) {
  return (
    <div
      className={`relative bg-slate-900/60 backdrop-blur-sm border rounded-xl p-4 overflow-hidden group hover:scale-[1.02] transition-all duration-300`}
      style={{ borderColor: `${glowColor}30` }}
    >
      {/* Glow effect */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{
          background: `radial-gradient(circle at 50% 50%, ${glowColor}08 0%, transparent 70%)`,
        }}
      />

      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wider mb-1">{label}</p>
          <p className={`text-2xl font-bold ${color} font-mono tracking-tight`}>{value}</p>
          <p className="text-[10px] text-slate-500 mt-1 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            {subtext}
          </p>
        </div>
        <div
          className="w-10 h-10 rounded-lg flex items-center justify-center"
          style={{ backgroundColor: `${glowColor}15` }}
        >
          <Icon className="w-5 h-5" style={{ color: glowColor }} />
        </div>
      </div>
    </div>
  );
}

export function LiveMetricsBar() {
  const [metrics, setMetrics] = useState<LiveMetrics | null>(null);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const data = await api.getMetrics();
        setMetrics(data);
      } catch (err) {
        console.error('Failed to fetch metrics:', err);
      }
    };

    fetchMetrics();
    // Refresh every 30 seconds
    const interval = setInterval(fetchMetrics, 30000);
    return () => clearInterval(interval);
  }, []);

  if (!metrics) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-slate-900/60 rounded-xl p-4 h-[100px] animate-pulse" />
        ))}
      </div>
    );
  }

  const formatCurrency = (amount: number) => {
    if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(2)} Cr`;
    if (amount >= 100000) return `₹${(amount / 100000).toFixed(2)} L`;
    return `₹${amount.toLocaleString('en-IN')}`;
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <MetricCard
        icon={AlertTriangle}
        label="Complaints Ingested"
        value={metrics.totalComplaintsIngested.toLocaleString('en-IN')}
        subtext="~8,000/day baseline"
        color="text-amber-400"
        glowColor="#f59e0b"
      />
      <MetricCard
        icon={MapPin}
        label="High-Risk Hotspots"
        value={String(metrics.highRiskHotspotsIdentified)}
        subtext="Active prediction zones"
        color="text-red-400"
        glowColor="#ef4444"
      />
      <MetricCard
        icon={Bell}
        label="Patrol Alerts Sent"
        value={String(metrics.activePatrolAlerts)}
        subtext="Multi-channel dispatched"
        color="text-sentinel-400"
        glowColor="#06b6d4"
      />
      <MetricCard
        icon={IndianRupee}
        label="Funds Blocked (Est.)"
        value={formatCurrency(metrics.fundsBlockedEstimate)}
        subtext="Preventive interception"
        color="text-green-400"
        glowColor="#22c55e"
      />
    </div>
  );
}
