// ============================================================
// SentinelCyber — Filter Panel for Heatmap
// ============================================================

import { useState } from 'react';
import { Filter, RotateCcw, ChevronDown } from 'lucide-react';
import { HotspotFilters, STATES, CRIME_LABELS, CrimeCategory } from '../../types';

interface FilterPanelProps {
  filters: HotspotFilters;
  onFilterChange: (filters: HotspotFilters) => void;
  onReset: () => void;
}

export function FilterPanel({ filters, onFilterChange, onReset }: FilterPanelProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  const updateFilter = (key: keyof HotspotFilters, value: string | number) => {
    onFilterChange({ ...filters, [key]: value });
  };

  return (
    <div className="bg-slate-900/70 backdrop-blur-sm border border-sentinel-500/10 rounded-xl overflow-hidden">
      {/* Header */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center justify-between w-full px-4 py-3 hover:bg-slate-800/40 transition-colors"
      >
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-sentinel-400" />
          <span className="text-sm font-semibold text-white">Filters</span>
        </div>
        <ChevronDown
          className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
            isExpanded ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isExpanded && (
        <div className="px-4 pb-4 space-y-4 border-t border-slate-800/50 pt-4 animate-slide-up">
          {/* State */}
          <div>
            <label className="block text-[11px] font-medium text-slate-400 uppercase tracking-wider mb-1.5">
              State / UT
            </label>
            <select
              value={filters.state}
              onChange={(e) => updateFilter('state', e.target.value)}
              className="w-full bg-slate-800/60 border border-slate-700/50 rounded-lg px-3 py-2 text-sm text-slate-200 outline-none focus:border-sentinel-500/50 transition-colors appearance-none cursor-pointer"
            >
              <option value="">All States</option>
              {STATES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          {/* Crime Category */}
          <div>
            <label className="block text-[11px] font-medium text-slate-400 uppercase tracking-wider mb-1.5">
              Crime Category
            </label>
            <select
              value={filters.crimeCategory}
              onChange={(e) => updateFilter('crimeCategory', e.target.value)}
              className="w-full bg-slate-800/60 border border-slate-700/50 rounded-lg px-3 py-2 text-sm text-slate-200 outline-none focus:border-sentinel-500/50 transition-colors appearance-none cursor-pointer"
            >
              <option value="">All Categories</option>
              {Object.entries(CRIME_LABELS).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </div>

          {/* Risk Threshold Slider */}
          <div>
            <label className="block text-[11px] font-medium text-slate-400 uppercase tracking-wider mb-1.5">
              Min Risk Score: <span className="text-sentinel-400 font-mono">{filters.minRisk}%</span>
            </label>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={filters.minRisk}
              onChange={(e) => updateFilter('minRisk', Number(e.target.value))}
              className="w-full h-1.5 bg-slate-700 rounded-full appearance-none cursor-pointer accent-sentinel-500"
            />
            <div className="flex justify-between text-[10px] text-slate-600 mt-1">
              <span>0%</span>
              <span>50%</span>
              <span>100%</span>
            </div>
          </div>

          {/* Date Range */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] font-medium text-slate-400 uppercase tracking-wider mb-1">
                From
              </label>
              <input
                type="date"
                value={filters.dateFrom}
                onChange={(e) => updateFilter('dateFrom', e.target.value)}
                className="w-full bg-slate-800/60 border border-slate-700/50 rounded-lg px-2 py-1.5 text-xs text-slate-300 outline-none focus:border-sentinel-500/50"
              />
            </div>
            <div>
              <label className="block text-[10px] font-medium text-slate-400 uppercase tracking-wider mb-1">
                To
              </label>
              <input
                type="date"
                value={filters.dateTo}
                onChange={(e) => updateFilter('dateTo', e.target.value)}
                className="w-full bg-slate-800/60 border border-slate-700/50 rounded-lg px-2 py-1.5 text-xs text-slate-300 outline-none focus:border-sentinel-500/50"
              />
            </div>
          </div>

          {/* Reset */}
          <button
            onClick={onReset}
            className="flex items-center justify-center gap-2 w-full py-2 rounded-lg border border-slate-700/50 text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors text-sm"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
}
