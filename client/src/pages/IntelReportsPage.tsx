// ============================================================
// SentinelCyber — Law Enforcement & FI Action Center (/intel-reports)
// ============================================================

import { useState, useEffect } from 'react';
import { TopBar } from '../components/layout/TopBar';
import { IntelTable } from '../components/intel/IntelTable';
import { CaseDrawer } from '../components/intel/CaseDrawer';
import { GeoJSONFeature, GeoJSONFeatureCollection } from '../types';
import { api } from '../services/api';
import {
  FileText,
  AlertOctagon,
  ShieldAlert,
  Search,
  Download,
  Filter,
  CheckCircle,
  BarChart2,
} from 'lucide-react';
import { SyndicateVectorsChart } from '../components/analytics/SyndicateVectorsChart';
import { MuleCashOutFlowChart } from '../components/analytics/MuleCashOutFlowChart';

type TabType = 'all' | 'critical' | 'moderate';

export function IntelReportsPage() {
  const [data, setData] = useState<GeoJSONFeatureCollection | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const [showAnalytics, setShowAnalytics] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const geoJSON = await api.getHotspots();
        setData(geoJSON);
      } catch (err) {
        console.error('Failed to load intel reports:', err);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  const allFeatures = data?.features || [];

  // Filter based on tab & search query
  const filteredFeatures = allFeatures.filter((f: GeoJSONFeature) => {
    const props = f.properties;
    const matchesSearch =
      props.locationName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      props.district.toLowerCase().includes(searchQuery.toLowerCase()) ||
      props.state.toLowerCase().includes(searchQuery.toLowerCase()) ||
      props.id.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (activeTab === 'critical') return props.riskScore >= 80;
    if (activeTab === 'moderate') return props.riskScore >= 50 && props.riskScore < 80;
    return true;
  });

  const criticalCount = allFeatures.filter((f) => f.properties.riskScore >= 80).length;
  const moderateCount = allFeatures.filter(
    (f) => f.properties.riskScore >= 50 && f.properties.riskScore < 80
  ).length;

  const exportCSV = () => {
    if (!filteredFeatures.length) return;
    const headers = ['Incident_ID', 'Location', 'District', 'State', 'Type', 'Risk_Score', 'Crime_Patterns', 'Window_Start', 'Window_End'];
    const rows = filteredFeatures.map((f) => {
      const p = f.properties;
      return [
        p.id,
        `"${p.locationName}"`,
        p.district,
        p.state,
        p.atmBranchType,
        `${p.riskScore}%`,
        `"${p.crimeCluster.join(', ')}"`,
        p.predictedWindowStart,
        p.predictedWindowEnd,
      ].join(',');
    });
    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `SentinelCyber_Intel_Export_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950">
      <TopBar
        title="Law Enforcement & Financial Institution Action Center"
        subtitle="Actionable predictive intelligence, patrol dispatch & account freeze coordination"
      />

      <div className="p-6 flex-1 flex flex-col space-y-6 max-w-[1700px] w-full mx-auto">
        {/* Header Summary & Actions */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/60 p-5 rounded-xl border border-sentinel-500/10">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-sentinel-400" />
              Preemptive Cash-Out Incident Dossiers
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Synchronized cross-jurisdictional intelligence feed connected to CFCFRMS (1930 Helpline)
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowAnalytics(!showAnalytics)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors ${
                showAnalytics
                  ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
              }`}
            >
              <BarChart2 className="w-3.5 h-3.5 text-cyan-400" />
              {showAnalytics ? 'Hide Analytics' : 'Plotly Analytics Deck'}
            </button>
            <button
              onClick={exportCSV}
              className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-sentinel-400" />
              Export Dossier (CSV)
            </button>
          </div>
        </div>

        {/* Collapsible Plotly Analytics Panel */}
        {showAnalytics && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 bg-slate-900/40 p-4 rounded-xl border border-slate-800 animate-in fade-in duration-200">
            <div className="bg-slate-900/60 border border-slate-800 p-3 rounded-xl">
              <SyndicateVectorsChart />
            </div>
            <div className="bg-slate-900/60 border border-slate-800 p-3 rounded-xl">
              <MuleCashOutFlowChart />
            </div>
          </div>
        )}

        {/* Tab Navigation & Search Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          {/* Tabs */}
          <div className="flex items-center gap-2 bg-slate-900/80 p-1.5 rounded-xl border border-slate-800">
            <button
              onClick={() => setActiveTab('all')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'all'
                  ? 'bg-sentinel-500/20 text-sentinel-300 border border-sentinel-500/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span>All Incidents</span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800">
                {allFeatures.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('critical')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'critical'
                  ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                  : 'text-slate-400 hover:text-red-300'
              }`}
            >
              <AlertOctagon className="w-3.5 h-3.5 text-red-400" />
              <span>Critical Priority (≥80%)</span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-red-950/60 text-red-300">
                {criticalCount}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('moderate')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'moderate'
                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                  : 'text-slate-400 hover:text-amber-300'
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
              <span>High / Moderate</span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-950/60 text-amber-300">
                {moderateCount}
              </span>
            </button>
          </div>

          {/* Search */}
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search location, district, ID..."
              className="w-full bg-slate-900/80 border border-slate-800 focus:border-sentinel-500 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder:text-slate-500 outline-none transition-colors"
            />
          </div>
        </div>

        {/* Intelligence Table */}
        {isLoading ? (
          <div className="h-96 flex items-center justify-center bg-slate-900/40 rounded-xl border border-slate-800">
            <div className="text-center">
              <div className="w-8 h-8 border-2 border-sentinel-400 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-xs text-slate-400 font-mono">Decrypting intelligence feed...</p>
            </div>
          </div>
        ) : (
          <IntelTable
            features={filteredFeatures}
            onViewCase={(id) => setSelectedCaseId(id)}
          />
        )}
      </div>

      {/* Case Evidence Slide-over Drawer */}
      <CaseDrawer
        hotspotId={selectedCaseId}
        onClose={() => setSelectedCaseId(null)}
      />
    </div>
  );
}
