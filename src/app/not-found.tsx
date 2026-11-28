import React from 'react';
import Link from 'next/link';
import {
  Shield,
  AlertTriangle,
  Home,
  MapPin,
  LayoutDashboard,
  Compass,
  ArrowRight,
  PhoneCall,
} from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8 py-16 bg-slate-950 text-slate-100 relative overflow-hidden">
      {/* Background radial glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(220,38,38,0.12),transparent_70%)] pointer-events-none" />

      <div className="max-w-xl mx-auto text-center space-y-6 relative z-10">
        {/* Tactical 404 Badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-red-950/60 border border-red-800/80 text-red-400 text-xs font-mono font-semibold">
          <AlertTriangle className="w-3.5 h-3.5 animate-pulse text-red-400" />
          <span>TACTICAL GRID ERROR // 404</span>
        </div>

        {/* Brand Shield & Error Code */}
        <div className="space-y-2">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-red-600 via-rose-600 to-amber-600 mx-auto flex items-center justify-center text-white shadow-xl shadow-red-950/60 border border-red-500/40">
            <Compass className="w-8 h-8 animate-spin" style={{ animationDuration: '12s' }} />
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white font-mono">
            404 — Sector Not Found
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto leading-relaxed">
            The requested operations sector or route coordinate does not exist, has been reassigned,
            or is currently outside the active Bangladesh Disaster Response grid.
          </p>
        </div>

        {/* Quick Action Navigation Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          <Link
            href="/"
            className="flex items-center justify-center gap-2 p-3 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 hover:bg-slate-800 text-xs font-semibold text-slate-200 transition-all hover:scale-[1.02]"
          >
            <Home className="w-4 h-4 text-red-400" />
            <span>National HQ</span>
          </Link>

          <Link
            href="/map"
            className="flex items-center justify-center gap-2 p-3 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 hover:bg-slate-800 text-xs font-semibold text-slate-200 transition-all hover:scale-[1.02]"
          >
            <MapPin className="w-4 h-4 text-emerald-400" />
            <span>Incident Map</span>
          </Link>

          <Link
            href="/dashboard"
            className="flex items-center justify-center gap-2 p-3 rounded-xl bg-red-600 hover:bg-red-500 text-xs font-bold text-white shadow-md shadow-red-950/50 transition-all hover:scale-[1.02]"
          >
            <LayoutDashboard className="w-4 h-4 text-white" />
            <span>Command Ops</span>
          </Link>
        </div>

        {/* Emergency Hotline Direct Dial Banner */}
        <div className="pt-6 border-t border-slate-800 flex flex-wrap items-center justify-center gap-4 text-xs text-slate-500">
          <span>Immediate Crisis Assistance:</span>
          <a
            href="tel:999"
            className="inline-flex items-center gap-1 font-mono font-bold text-red-400 hover:text-white transition-colors"
          >
            <PhoneCall className="w-3.5 h-3.5 text-red-400" />
            National Police / Fire: 999
          </a>
          <span>•</span>
          <a
            href="tel:1090"
            className="inline-flex items-center gap-1 font-mono font-bold text-amber-400 hover:text-white transition-colors"
          >
            <PhoneCall className="w-3.5 h-3.5 text-amber-400" />
            Disaster Warning: 1090
          </a>
        </div>
      </div>
    </div>
  );
}
