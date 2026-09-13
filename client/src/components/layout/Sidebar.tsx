// ============================================================
// SentinelCyber — Sidebar Navigation
// ============================================================

import { NavLink } from 'react-router-dom';
import {
  Shield,
  Map,
  FileText,
  FilePlus2,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Activity,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { ROLE_LABELS } from '../../types';

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

const navItems = [
  { path: '/dashboard', label: 'Risk Heatmap', icon: Map },
  { path: '/intel-reports', label: 'Intel Reports', icon: FileText },
  { path: '/file-complaint', label: 'File Complaint & Trace', icon: FilePlus2 },
];

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const { user, logout } = useAuth();

  return (
    <aside
      className={`fixed left-0 top-0 h-full z-40 transition-all duration-300 ease-in-out flex flex-col ${
        collapsed ? 'w-[72px]' : 'w-64'
      } bg-slate-900/95 backdrop-blur-xl border-r border-sentinel-500/10`}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 h-16 border-b border-sentinel-500/10 shrink-0">
        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-sentinel-400 to-sentinel-600 flex items-center justify-center shrink-0">
          <Shield className="w-5 h-5 text-white" />
        </div>
        {!collapsed && (
          <div className="animate-fade-in overflow-hidden">
            <h1 className="text-sm font-bold text-white tracking-wide leading-tight">SentinelCyber</h1>
            <p className="text-[10px] text-sentinel-400 font-mono leading-tight">MHA / I4C</p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group ${
                isActive
                  ? 'bg-sentinel-500/15 text-sentinel-300 border border-sentinel-500/20'
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200 border border-transparent'
              }`
            }
          >
            <item.icon className="w-5 h-5 shrink-0" />
            {!collapsed && (
              <span className="text-sm font-medium truncate">{item.label}</span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* System Status */}
      {!collapsed && (
        <div className="px-3 pb-2 animate-fade-in">
          <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700/50">
            <div className="flex items-center gap-2 mb-1">
              <Activity className="w-3.5 h-3.5 text-green-400" />
              <span className="text-[11px] font-medium text-green-400">System Operational</span>
            </div>
            <p className="text-[10px] text-slate-500 font-mono">Threat Engine v1.0 • Live</p>
          </div>
        </div>
      )}

      {/* User Panel */}
      <div className="border-t border-sentinel-500/10 p-3 shrink-0">
        {!collapsed && user && (
          <div className="mb-3 animate-fade-in">
            <p className="text-xs font-semibold text-white truncate">{user.fullName}</p>
            <p className="text-[10px] text-sentinel-400 font-mono truncate">{ROLE_LABELS[user.role]}</p>
          </div>
        )}
        <button
          onClick={logout}
          className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-red-400/80 hover:bg-red-500/10 hover:text-red-400 transition-colors duration-200 text-sm"
          title="Logout"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {!collapsed && <span className="font-medium">Logout</span>}
        </button>
      </div>

      {/* Collapse Toggle */}
      <button
        onClick={onToggle}
        className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-slate-800 border border-sentinel-500/30 flex items-center justify-center text-sentinel-400 hover:bg-sentinel-500/20 transition-colors z-50"
      >
        {collapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
      </button>
    </aside>
  );
}
