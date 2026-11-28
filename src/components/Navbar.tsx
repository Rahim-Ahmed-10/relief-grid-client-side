'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Shield,
  MapPin,
  AlertTriangle,
  HeartHandshake,
  Home,
  Building2,
  BarChart3,
  Menu,
  X,
  ChevronDown,
  PhoneCall,
  LayoutDashboard,
  LogOut,
  LogIn,
  UserPlus,
  Check,
  Sparkles,
} from 'lucide-react';
import { useReliefStore } from '@/store/reliefStore';
import { useAuth } from '@/context/AuthContext';
import { Role, DEFAULT_USERS } from '@/lib/types';

const NAV_LINKS = [
  { href: '/', label: 'Overview', icon: Home },
  { href: '/map', label: 'Live Map', icon: MapPin },
  { href: '/shelters', label: 'Shelters', icon: Building2 },
  { href: '/analytics', label: 'Analytics', icon: BarChart3 },
  { href: '/request-relief', label: 'Request Aid', icon: HeartHandshake },
];

const ROLES_LIST: { role: Role; label: string; badge: string; dot: string }[] = [
  { role: 'ADMIN', label: 'Admin', badge: 'National HQ', dot: 'bg-rose-500' },
  { role: 'COORDINATOR', label: 'Coordinator', badge: 'Regional Ops', dot: 'bg-sky-500' },
  { role: 'ORGANIZATION', label: 'Organization', badge: 'NGO Supply', dot: 'bg-violet-500' },
  { role: 'SHELTER_MANAGER', label: 'Shelter Lead', badge: 'Camp Ops', dot: 'bg-amber-500' },
  { role: 'VOLUNTEER', label: 'Volunteer', badge: 'Field Team', dot: 'bg-emerald-500' },
];

export function Navbar() {
  const pathname = usePathname();
  const { currentRole, switchRole, stats } = useReliefStore();
  const { user, logout } = useAuth();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Logged-in user's role takes priority; derived directly without triggering switchRole in useEffect
  const userRoleNormalized = user?.role ? (user.role.toUpperCase() as Role) : undefined;
  const effectiveRole: Role =
    mounted && userRoleNormalized ? userRoleNormalized : currentRole;

  const activeRole =
    ROLES_LIST.find((r) => r.role === effectiveRole) || ROLES_LIST[0];

  const isAuthenticated = Boolean(mounted && user);

  return (
    <header className="sticky top-0 z-50 w-full bg-[#060913]/95 backdrop-blur-xl border-b border-white/[0.08] overflow-x-clip">
      {/* Slim Live Alert Strip */}
      <div className="bg-gradient-to-r from-rose-950/90 via-[#140a14] to-[#060913] border-b border-rose-500/20">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-8 flex items-center justify-between gap-2 text-[11px] sm:text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-300 font-semibold tracking-wide whitespace-nowrap">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping" />
              LIVE OPS
            </span>
            <span className="text-slate-300 truncate">
              Level 3 Flood & Coastal Response — Sylhet, Feni, Kurigram & Khulna
            </span>
          </div>

          <div className="flex items-center gap-3 flex-shrink-0">
            <span className="hidden md:inline-flex items-center gap-1.5 text-slate-400 whitespace-nowrap">
              <strong className="text-white font-semibold">{stats.activeIncidents}</strong> Active Alerts
            </span>
            <a
              href="tel:999"
              className="inline-flex items-center gap-1.5 text-rose-300 hover:text-white font-semibold transition-colors whitespace-nowrap"
            >
              <PhoneCall className="w-3 h-3 text-rose-400" />
              <span>Emergency: 999 / 1090</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6">
        <div className="flex items-center justify-between h-16 gap-2 xl:gap-4">
          {/* Left: Clean Modern Brand Logo */}
          <Link href="/" className="flex items-center gap-2.5 flex-shrink-0 group">
            <div className="relative w-9 h-9 rounded-xl bg-gradient-to-tr from-rose-600 to-orange-500 flex items-center justify-center shadow-lg shadow-rose-600/25 ring-1 ring-white/15 group-hover:scale-105 transition-transform">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="text-base sm:text-lg font-bold tracking-tight text-white whitespace-nowrap">
                  Relief<span className="text-rose-500">Grid</span>
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-white/[0.06] text-slate-300 border border-white/10">
                  BD
                </span>
              </div>
              <span className="text-[11px] text-slate-400 leading-none hidden sm:block whitespace-nowrap">
                Crisis Command Network
              </span>
            </div>
          </Link>

          {/* Center: Navigation Links */}
          <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1 min-w-0">
            {NAV_LINKS.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative inline-flex items-center gap-1.5 px-2.5 xl:px-3 py-2 rounded-lg text-[13px] font-medium whitespace-nowrap transition-all ${isActive
                      ? 'text-white bg-white/[0.08]'
                      : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
                    }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 xl:w-4 xl:h-4 flex-shrink-0 ${isActive ? 'text-rose-400' : 'text-slate-500'
                      }`}
                  />
                  <span>{link.label}</span>
                  {isActive && (
                    <span className="absolute bottom-0 left-2.5 right-2.5 h-[2px] rounded-full bg-gradient-to-r from-rose-500 to-orange-400" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right: Action Cluster */}
          <div className="hidden md:flex items-center gap-2 flex-shrink-0">
            <Link
              href="/report-incident"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-[12px] xl:text-[13px] font-semibold bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white shadow-md shadow-rose-950/50 ring-1 ring-rose-400/30 whitespace-nowrap transition-all"
            >
              <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
              <span>Report Incident</span>
            </Link>

            {/* Role Badge / Switcher (Locked to User Role when Logged In) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  if (!isAuthenticated) {
                    setRoleMenuOpen(!roleMenuOpen);
                  }
                }}
                disabled={isAuthenticated}
                title={
                  isAuthenticated
                    ? `Signed in as ${activeRole.label}`
                    : 'Switch Active Demo Role'
                }
                className={`inline-flex items-center gap-1.5 px-2.5 xl:px-3 py-2 rounded-lg text-[12px] xl:text-[13px] font-medium border whitespace-nowrap transition-colors ${isAuthenticated
                    ? 'bg-white/[0.06] text-slate-100 border-white/15 cursor-default'
                    : 'bg-white/[0.04] hover:bg-white/[0.08] text-slate-200 border-white/10 cursor-pointer'
                  }`}
              >
                <span className={`w-2 h-2 rounded-full flex-shrink-0 ${activeRole.dot}`} />
                <span>{activeRole.label}</span>
                {!isAuthenticated && (
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                )}
              </button>

              {!isAuthenticated && roleMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setRoleMenuOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-72 rounded-xl bg-[#0c1120] border border-slate-700/80 shadow-2xl shadow-black/80 p-1.5 z-50">
                    <div className="px-3 py-2 border-b border-slate-800/80 mb-1">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                        <Sparkles className="w-3.5 h-3.5 text-rose-400" />
                        <span>Operational Role</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Or sign up with your own role
                      </p>
                    </div>

                    <div className="space-y-0.5">
                      {ROLES_LIST.map((r) => {
                        const isCurrent = r.role === currentRole;
                        const defaultUser = DEFAULT_USERS[r.role];
                        return (
                          <button
                            type="button"
                            key={r.role}
                            onClick={() => {
                              switchRole(r.role);
                              setRoleMenuOpen(false);
                            }}
                            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-left transition-colors ${isCurrent
                                ? 'bg-white/[0.08] text-white'
                                : 'text-slate-300 hover:bg-white/[0.04]'
                              }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className={`w-2 h-2 rounded-full flex-shrink-0 ${r.dot}`} />
                              <div className="truncate">
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-semibold text-white">
                                    {r.label}
                                  </span>
                                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                                    {r.badge}
                                  </span>
                                </div>
                                <p className="text-[11px] text-slate-400 truncate">
                                  {defaultUser.name}
                                </p>
                              </div>
                            </div>
                            {isCurrent && (
                              <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Auth / Dashboard Actions */}
            {isAuthenticated ? (
              <div className="flex items-center gap-1.5 pl-1.5 border-l border-white/10">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-[12px] xl:text-[13px] font-semibold bg-white text-slate-950 hover:bg-slate-200 whitespace-nowrap transition-colors"
                >
                  <LayoutDashboard className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>Dashboard</span>
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-white/[0.05] transition-colors flex-shrink-0"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 pl-1.5 border-l border-white/10">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1 px-2.5 xl:px-3 py-2 rounded-lg text-[12px] xl:text-[13px] font-medium text-slate-300 hover:text-white hover:bg-white/[0.05] whitespace-nowrap transition-colors"
                >
                  <LogIn className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>Sign In</span>
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center gap-1 px-3 xl:px-3.5 py-2 rounded-lg text-[12px] xl:text-[13px] font-semibold bg-white text-slate-950 hover:bg-slate-200 whitespace-nowrap transition-colors"
                >
                  <UserPlus className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>Sign Up</span>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Hamburger */}
          <div className="flex md:hidden items-center gap-2 flex-shrink-0">
            <Link
              href="/report-incident"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-rose-600 text-white whitespace-nowrap"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Report</span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-300 hover:text-white bg-white/[0.05] border border-white/10"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#080c18] border-t border-white/10 px-4 py-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {NAV_LINKS.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-medium ${isActive
                      ? 'bg-white/10 text-white font-semibold'
                      : 'text-slate-400 hover:bg-white/5 hover:text-white'
                    }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-rose-400' : 'text-slate-500'}`} />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </div>

          <div className="pt-3 border-t border-white/10">
            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                <Link
                  href="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg bg-white text-slate-950 text-sm font-semibold"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Dashboard ({activeRole.label})</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  className="px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm font-medium text-slate-300"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm font-medium text-white"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Sign In</span>
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-white text-slate-950 text-sm font-semibold"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Sign Up</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}