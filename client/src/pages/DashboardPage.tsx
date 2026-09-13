// ============================================================
// SentinelCyber — Risk Heatmap & GIS Dashboard (/dashboard)
// High-Performance Mapbox/Deck.GL Engine & Plotly Analytics Deck
// ============================================================

import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { TopBar } from '../components/layout/TopBar';
import { LiveMetricsBar } from '../components/dashboard/LiveMetricsBar';
import { FilterPanel } from '../components/dashboard/FilterPanel';
import { HeatmapView } from '../components/dashboard/HeatmapView';
import { PredictiveTrendChart } from '../components/analytics/PredictiveTrendChart';
import { SyndicateVectorsChart } from '../components/analytics/SyndicateVectorsChart';
import { MuleCashOutFlowChart } from '../components/analytics/MuleCashOutFlowChart';
import { HotspotFilters, GeoJSONFeatureCollection } from '../types';
import { api } from '../services/api';
import {
  RefreshCw,
  Radio,
  Layers,
  AlertCircle,
  TrendingUp,
  BarChart3,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  BellRing,
} from 'lucide-react';

const initialFilters: HotspotFilters = {
  state: '',
  crimeCategory: '',
  minRisk: 0,
  dateFrom: '',
  dateTo: '',
};

type AnalyticsTab = 'trend' | 'syndicates' | 'banking';

export function DashboardPage() {
  const [searchParams] = useSearchParams();
  const focusHotspotId = searchParams.get('focus') || undefined;
  const focusLat = searchParams.get('lat') ? Number(searchParams.get('lat')) : undefined;
  const focusLng = searchParams.get('lng') ? Number(searchParams.get('lng')) : undefined;
  const focusCoords: [number, number] | undefined = focusLat && focusLng ? [focusLat, focusLng] : undefined;

  const [filters, setFilters] = useState<HotspotFilters>(initialFilters);
  const [data, setData] = useState<GeoJSONFeatureCollection | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastRefreshed, setLastRefreshed] = useState<Date>(new Date());
  const [activeAnalyticsTab, setActiveAnalyticsTab] = useState<AnalyticsTab>('trend');
  const [showAnalyticsDeck, setShowAnalyticsDeck] = useState(true);

  const fetchHotspots = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const geoJSON = await api.getHotspots(filters);
      setData(geoJSON);
      setLastRefreshed(new Date());
    } catch (err) {
      console.error('Failed to load hotspots:', err);
      setError(err instanceof Error ? err.message : 'Failed to retrieve predictive hotspots');
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchHotspots();
  }, [fetchHotspots]);

  const handleResetFilters = () => {
    setFilters(initialFilters);
  };

  const criticalCount = data?.features.filter((f) => f.properties.riskScore >= 80).length || 0;
  const totalCount = data?.features.length || 0;

  return (
    <div className="min-h-screen flex flex-col bg-slate-950">
      <TopBar
        title="Predictive Cash-Out Risk Heatmap & GIS Center"
        subtitle="Deck.GL WebGL & Mapbox Geospatial Engine • High-Velocity Interdiction"
      />

      {/* Real-time 1930 Helpline Incident Marquee Ticker */}
      <div className="bg-slate-900/70 border-b border-slate-800/80 px-6 py-1.5 flex items-center gap-3 text-xs overflow-hidden">
        <span className="flex items-center gap-1.5 text-cyan-400 font-mono text-[11px] font-semibold shrink-0 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-800/50">
          <BellRing className="w-3 h-3 text-cyan-400 animate-pulse" />
          1930 HELPLINE FEED:
        </span>
        <div className="flex-1 overflow-hidden whitespace-nowrap">
          <p className="inline-block text-[11px] text-slate-300 font-mono animate-marquee">
            [NEW ALERT] ₹4.8 Lakhs cyber extortion routed to Pune ATM cluster • [PREDICTION CONFIRMED] Nodal freeze applied for ₹12.5L in HDFC mule account (Branch: Bengaluru Koramangala) • [PATROL DISPATCH] PCR Unit 4 en route to SBI Connaught Place e-Corner • [INTEL NOTICE] Surge in Mewat-origin digital arrest callers targeting senior citizens in Mumbai Suburban.
          </p>
        </div>
      </div>

      <div className="p-6 flex-1 flex flex-col space-y-6 max-w-[1750px] w-full mx-auto">
        {/* Live Metrics Bar */}
        <LiveMetricsBar />

        {/* Dashboard Control & Status Strip */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900/60 p-3.5 rounded-xl border border-slate-800">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Radio className="w-3.5 h-3.5 animate-pulse text-emerald-400" />
              Deck.GL & Mapbox: Synchronized
            </span>
            <span className="text-xs text-slate-400 font-mono hidden sm:inline">
              Hardware Acceleration: WebGL 2.0 • PostGIS Spatial Projection
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="text-slate-500 font-mono text-[11px]">
              Last updated: {lastRefreshed.toLocaleTimeString()}
            </span>
            <button
              onClick={() => fetchHotspots()}
              disabled={isLoading}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>

        {/* Error Notification */}
        {error && (
          <div className="p-4 rounded-xl bg-red-950/40 border border-red-500/40 text-red-200 text-xs flex items-center gap-3">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Main Content Area: GIS Deck.GL Map + Filter Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1 min-h-[640px]">
          {/* Left Column: Filter Panel & Operational Guidance */}
          <div className="lg:col-span-3 space-y-4">
            <FilterPanel
              filters={filters}
              onFilterChange={setFilters}
              onReset={handleResetFilters}
            />

            {/* Quick Intelligence Summary Card */}
            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-400 space-y-3">
              <div className="flex items-center gap-2 text-cyan-400 font-semibold">
                <Layers className="w-4 h-4" />
                <span>Tactical Geospatial Guidance</span>
              </div>
              <p className="text-[11px] leading-relaxed text-slate-400">
                Red hotspots (≥80% risk) highlight high-probability cash-out extraction points within a 90-minute window. Hold mouse and drag with right-click or toggle 3D mode for perspective viewing.
              </p>
            </div>
          </div>

          {/* Right Column: Deck.GL + Mapbox Heatmap */}
          <div className="lg:col-span-9 h-[640px] lg:h-auto rounded-xl overflow-hidden shadow-2xl border border-slate-800 relative flex flex-col">
            <HeatmapView
              data={data}
              isLoading={isLoading}
              focusCoords={focusCoords}
              focusHotspotId={focusHotspotId}
            />
          </div>
        </div>

        {/* Plotly Interactive Intelligence Deck */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
          {/* Header & Tabs */}
          <div className="px-5 py-3 border-b border-slate-800 flex items-center justify-between bg-slate-900/80">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-cyan-400" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                  Plotly.js Predictive Intelligence Analytics
                </h3>
              </div>

              {/* Sub-tabs */}
              <div className="hidden sm:flex items-center gap-1 bg-slate-950/80 p-1 rounded-lg border border-slate-800 text-xs">
                <button
                  onClick={() => setActiveAnalyticsTab('trend')}
                  className={`px-3 py-1 rounded text-[11px] font-medium transition-all ${
                    activeAnalyticsTab === 'trend'
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  24h Predictive Trend
                </button>
                <button
                  onClick={() => setActiveAnalyticsTab('syndicates')}
                  className={`px-3 py-1 rounded text-[11px] font-medium transition-all ${
                    activeAnalyticsTab === 'syndicates'
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Syndicate Vectors
                </button>
                <button
                  onClick={() => setActiveAnalyticsTab('banking')}
                  className={`px-3 py-1 rounded text-[11px] font-medium transition-all ${
                    activeAnalyticsTab === 'banking'
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Bank Interdictions
                </button>
              </div>
            </div>

            {/* Collapse / Expand Toggle */}
            <button
              onClick={() => setShowAnalyticsDeck(!showAnalyticsDeck)}
              className="flex items-center gap-1 text-slate-400 hover:text-white text-xs px-2 py-1 rounded hover:bg-slate-800 transition-colors"
            >
              <span>{showAnalyticsDeck ? 'Minimize' : 'Expand'}</span>
              {showAnalyticsDeck ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>

          {/* Plotly Chart Body */}
          {showAnalyticsDeck && (
            <div className="p-4 grid grid-cols-1 lg:grid-cols-3 gap-4 bg-slate-950/50">
              <div className="lg:col-span-1 bg-slate-900/50 border border-slate-800/80 rounded-xl p-3">
                <PredictiveTrendChart criticalCount={criticalCount} totalHotspots={totalCount} />
              </div>
              <div className="lg:col-span-1 bg-slate-900/50 border border-slate-800/80 rounded-xl p-3">
                <SyndicateVectorsChart />
              </div>
              <div className="lg:col-span-1 bg-slate-900/50 border border-slate-800/80 rounded-xl p-3">
                <MuleCashOutFlowChart />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
