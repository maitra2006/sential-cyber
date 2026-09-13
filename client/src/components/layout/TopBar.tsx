// ============================================================
// SentinelCyber — Command Center Top Bar
// Human-Engineered Telemetry, Dual Clock & Officer Clearance
// ============================================================

import React, { useState, useEffect } from 'react';
import { Bell, Search, ShieldCheck, Volume2, VolumeX, Activity, Radio } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { ROLE_LABELS } from '../../types';

interface TopBarProps {
  title: string;
  subtitle?: string;
}

export function TopBar({ title, subtitle }: TopBarProps) {
  const { user } = useAuth();
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [time, setTime] = useState<Date>(new Date());
  const [useUTC, setUseUTC] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedTime = useUTC
    ? time.toUTCString().slice(17, 25) + ' UTC'
    : time.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' IST';

  return (
    <header className="h-16 bg-slate-900/90 backdrop-blur-xl border-b border-slate-800 flex items-center justify-between px-6 sticky top-0 z-30 select-none">
      {/* Left: Title & Subtitle */}
      <div className="flex items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-white tracking-tight">{title}</h2>
            <span className="hidden sm:inline-block px-2 py-0.5 text-[9px] font-mono font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 rounded">
              DEF-SYS V2.4
            </span>
          </div>
          {subtitle && <p className="text-[11px] text-slate-400 font-sans">{subtitle}</p>}
        </div>
      </div>

      {/* Center: Live Clock & Network Ping */}
      <div className="hidden xl:flex items-center gap-5 px-3 py-1.5 rounded-lg bg-slate-950/60 border border-slate-800/80 text-xs">
        <div className="flex items-center gap-2">
          <Activity className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
          <span className="text-[11px] font-mono text-slate-400">SYNC:</span>
          <span className="text-[11px] font-mono font-bold text-emerald-400">14ms</span>
        </div>
        <div className="w-px h-4 bg-slate-800" />
        <button
          onClick={() => setUseUTC(!useUTC)}
          className="flex items-center gap-1.5 text-slate-300 hover:text-white font-mono text-xs transition-colors"
          title="Click to toggle IST / UTC"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
          <span>{formattedTime}</span>
        </button>
      </div>

      {/* Right: Actions, Notifications, User */}
      <div className="flex items-center gap-3">
        {/* Quick Search */}
        <div className="hidden md:flex items-center gap-2 bg-slate-800/50 border border-slate-700/60 rounded-lg px-3 py-1.5">
          <Search className="w-3.5 h-3.5 text-slate-500" />
          <input
            type="text"
            placeholder="Quick search... (Ctrl+K)"
            className="bg-transparent text-xs text-slate-200 placeholder:text-slate-500 outline-none w-40"
          />
        </div>

        {/* Audio Alert Toggle */}
        <button
          onClick={() => setSoundEnabled(!soundEnabled)}
          className={`p-2 rounded-lg border transition-colors ${
            soundEnabled
              ? 'bg-slate-800/60 border-slate-700/60 text-cyan-400 hover:bg-slate-800'
              : 'bg-slate-900 border-slate-800 text-slate-500'
          }`}
          title={soundEnabled ? 'Patrol Audio Alarms: Enabled' : 'Patrol Audio Alarms: Muted'}
        >
          {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </button>

        {/* Notification Bell */}
        <button className="relative p-2 rounded-lg bg-slate-800/60 border border-slate-700/60 hover:bg-slate-800 transition-colors">
          <Bell className="w-4 h-4 text-slate-300" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse shadow-sm shadow-red-500" />
        </button>

        {/* User Clearance Badge */}
        {user && (
          <div className="flex items-center gap-2.5 bg-slate-800/60 border border-slate-700/70 rounded-lg px-3 py-1.5 shadow-sm">
            <div className="w-7 h-7 rounded-md bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center font-mono text-xs font-bold text-white shadow">
              {user.fullName.slice(0, 1)}
            </div>
            <div className="hidden lg:block text-left">
              <p className="text-xs font-semibold text-white leading-tight">{user.fullName}</p>
              <div className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <p className="text-[10px] text-cyan-400 font-mono">{ROLE_LABELS[user.role] || user.role}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
