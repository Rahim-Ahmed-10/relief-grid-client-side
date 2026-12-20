import React from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  Home,
  MapPin,
  LayoutDashboard,
  Compass,
  PhoneCall,
} from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8 py-16 bg-slate-50 text-slate-900 relative overflow-hidden">
      <div className="max-w-xl mx-auto text-center space-y-6 relative z-10">
        {/* Tactical 404 Badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-red-50 border border-red-200 text-red-700 text-xs font-mono font-semibold">
          <AlertTriangle className="w-3.5 h-3.5 animate-pulse text-red-600" />
          <span>TACTICAL GRID ERROR // 404</span>
        </div>

        {/* Brand Shield & Error Code */}
        <div className="space-y-2">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-red-600 via-rose-600 to-amber-500 mx-auto flex items-center justify-center text-white shadow-lg border border-red-200">
            <Compass className="w-8 h-8 animate-spin" style={{ animationDuration: '12s' }} />
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 font-mono">
            404 — Sector Not Found
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
            The requested operations sector or route coordinate does not exist, has been reassigned,
            or is currently outside the active Bangladesh Disaster Response grid.
          </p>
        </div>

        {/* Quick Action Navigation Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          <Link
            href="/"
            className="flex items-center justify-center gap-2 p-3 rounded-xl bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-800 shadow-xs transition-all hover:scale-[1.02]"
          >
            <Home className="w-4 h-4 text-red-600" />
            <span>National HQ</span>
          </Link>

          <Link
            href="/map"
            className="flex items-center justify-center gap-2 p-3 rounded-xl bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-800 shadow-xs transition-all hover:scale-[1.02]"
          >
            <MapPin className="w-4 h-4 text-emerald-600" />
            <span>Incident Map</span>
          </Link>

          <Link
            href="/dashboard"
            className="flex items-center justify-center gap-2 p-3 rounded-xl bg-red-600 hover:bg-red-700 text-xs font-bold text-white shadow-sm transition-all hover:scale-[1.02]"
          >
            <LayoutDashboard className="w-4 h-4 text-white" />
            <span>Command Ops</span>
          </Link>
        </div>

        {/* Emergency Hotline Direct Dial Banner */}
        <div className="pt-6 border-t border-slate-200 flex flex-wrap items-center justify-center gap-4 text-xs text-slate-600">
          <span>Immediate Crisis Assistance:</span>
          <a
            href="tel:999"
            className="inline-flex items-center gap-1 font-mono font-bold text-red-600 hover:text-red-800 transition-colors"
          >
            <PhoneCall className="w-3.5 h-3.5 text-red-600" />
            National Police / Fire: 999
          </a>
          <span>•</span>
          <a
            href="tel:1090"
            className="inline-flex items-center gap-1 font-mono font-bold text-amber-700 hover:text-amber-900 transition-colors"
          >
            <PhoneCall className="w-3.5 h-3.5 text-amber-600" />
            Disaster Warning: 1090
          </a>
        </div>
      </div>
    </div>
  );
}
