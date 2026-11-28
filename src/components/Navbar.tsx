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
  PieChart,
  Menu,
  X,
  UserCheck,
  ChevronDown,
  Radio,
  PhoneCall,
  LayoutDashboard,
  LogOut,
  LogIn,
  UserPlus,
} from 'lucide-react';
import { useReliefStore } from '@/store/reliefStore';
import { useAuth } from '@/context/AuthContext';
import { Role, DEFAULT_USERS } from '@/lib/types';

const NAV_LINKS = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/map', label: 'Incident Map', icon: MapPin },
  { href: '/report-incident', label: 'Report Incident', icon: AlertTriangle, highlight: true },
  { href: '/request-relief', label: 'Request Relief', icon: HeartHandshake },
  { href: '/shelters', label: 'Shelters', icon: Building2 },
  { href: '/analytics', label: 'Analytics', icon: PieChart },
];

const ROLES_LIST: { role: Role; label: string; description: string; color: string }[] = [
  {
    role: 'ADMIN',
    label: 'Admin',
    description: 'National Directorate & System Oversight',
    color: 'bg-red-500/20 text-red-400 border-red-500/30',
  },
  {
    role: 'COORDINATOR',
    label: 'Coordinator',
    description: 'Regional Ops Triage & Team Dispatch',
    color: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  },
  {
    role: 'ORGANIZATION',
    label: 'Organization',
    description: 'NGO & Warehouse Inventory Supply',
    color: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  },
  {
    role: 'SHELTER_MANAGER',
    label: 'Shelter Manager',
    description: 'Evacuee Intake & Capacity Control',
    color: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  },
  {
    role: 'VOLUNTEER',
    label: 'Volunteer',
    description: 'Frontline Rescue & Field Aid Tasks',
    color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  },
];

export function Navbar() {
  const pathname = usePathname();
  const { currentRole, currentUser, switchRole, stats } = useReliefStore();
  const { user, logout } = useAuth();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const activeRoleConfig = ROLES_LIST.find((r) => r.role === currentRole) || ROLES_LIST[0];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-800 bg-slate-950/90 backdrop-blur-md">
      {/* Emergency Operational Status Ribbon */}
      <div className="bg-red-950/80 border-b border-red-900/40 px-4 py-1.5 text-xs text-red-200">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
            </span>
            <span className="font-semibold tracking-wide uppercase text-[11px] text-red-300">
              National Disaster Ops Active
            </span>
            <span className="hidden sm:inline text-red-400/60">•</span>
            <span className="hidden sm:inline text-red-300">
              Level 3 Inundation & Coastal Response (Sylhet, Feni, Kurigram, Khulna)
            </span>
          </div>
          <div className="flex items-center gap-4 text-[11px]">
            <span className="text-slate-300 hidden md:inline">
              <strong className="text-white font-mono">{stats.activeIncidents}</strong> Active Incidents
            </span>
            <span className="text-slate-400 hidden md:inline">|</span>
            <a
              href="tel:999"
              className="inline-flex items-center gap-1 font-semibold text-red-300 hover:text-white transition-colors"
            >
              <PhoneCall className="w-3 h-3 text-red-400" />
              Hotline: <span className="underline font-mono">999</span> / <span className="underline font-mono">1090</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-3 group flex-shrink-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-600 via-rose-600 to-amber-600 flex items-center justify-center shadow-lg shadow-red-950/50 border border-red-500/30 group-hover:scale-105 transition-transform">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold tracking-tight text-white group-hover:text-red-400 transition-colors">
                  Relief<span className="text-red-500">Grid</span>
                </span>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-red-950 text-red-400 border border-red-800/60">
                  BD
                </span>
              </div>
              <p className="text-[11px] text-slate-400 -mt-0.5 tracking-tight font-medium">
                Disaster Response Network
              </p>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
            {NAV_LINKS.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;

              if (link.highlight) {
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-600 hover:bg-red-500 text-white shadow-sm shadow-red-900/30 transition-all hover:scale-[1.02]"
                  >
                    <Icon className="w-3.5 h-3.5 text-white animate-pulse" />
                    <span>{link.label}</span>
                  </Link>
                );
              }

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-slate-800 text-white font-semibold'
                      : 'text-slate-300 hover:text-white hover:bg-slate-900'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-red-400' : 'text-slate-400'}`} />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Section: Role Switcher & Auth Actions */}
          <div className="hidden sm:flex items-center gap-3">
            {/* Role Switcher Dropdown */}
            <div className="relative">
              <button
                onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${activeRoleConfig.color} hover:brightness-110 shadow-sm`}
                title="Switch Demo Role"
              >
                <Radio className="w-3.5 h-3.5 animate-pulse" />
                <div className="text-left">
                  <div className="text-[10px] uppercase font-bold tracking-wider opacity-75">
                    Demo Role
                  </div>
                  <div className="font-semibold text-white leading-tight">
                    {activeRoleConfig.label}
                  </div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 ml-1 opacity-70" />
              </button>

              {roleDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setRoleDropdownOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-72 rounded-xl border border-slate-800 bg-slate-900 shadow-2xl p-2 z-50 text-slate-100">
                    <div className="px-3 py-2 border-b border-slate-800 text-xs text-slate-400">
                      <div className="font-semibold text-white">Select Active Role</div>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Permissions and store validation react immediately.
                      </p>
                    </div>
                    <div className="py-1 space-y-1">
                      {ROLES_LIST.map((r) => {
                        const isCurrent = r.role === currentRole;
                        const defaultUser = DEFAULT_USERS[r.role];
                        return (
                          <button
                            key={r.role}
                            onClick={() => {
                              switchRole(r.role);
                              setRoleDropdownOpen(false);
                            }}
                            className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors flex items-start gap-2.5 ${
                              isCurrent
                                ? 'bg-slate-800 text-white border border-slate-700'
                                : 'hover:bg-slate-800/60 text-slate-300'
                            }`}
                          >
                            <span
                              className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                                isCurrent ? 'bg-red-400' : 'bg-slate-600'
                              }`}
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between">
                                <span className="font-semibold text-white">{r.label}</span>
                                {isCurrent && (
                                  <span className="text-[10px] text-red-400 font-mono">
                                    ACTIVE
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-slate-400 truncate">
                                {defaultUser.name}
                              </p>
                              <p className="text-[10px] text-slate-500 mt-0.5">
                                {r.description}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Auth Actions: Authenticated (Dashboard & Logout) vs Unauthenticated (Sign In & Sign Up) */}
            {mounted && user ? (
              <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-600 hover:bg-red-500 text-white shadow-sm shadow-red-950/40 transition-all hover:scale-[1.02]"
                >
                  <LayoutDashboard className="w-3.5 h-3.5 text-white" />
                  <span>Dashboard</span>
                </Link>
                <button
                  onClick={logout}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-red-400 hover:bg-slate-900 border border-transparent hover:border-slate-800 transition-colors"
                  title="Sign Out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden xl:inline">Logout</span>
                </button>
                <div className="hidden 2xl:flex items-center gap-2 pl-1 text-xs">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span className="text-slate-300 font-medium truncate max-w-[100px]">
                    {user.name.split(' ')[0]}
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-900 border border-slate-800 transition-colors"
                >
                  <LogIn className="w-3.5 h-3.5 text-slate-400" />
                  <span>Sign In</span>
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-600 hover:bg-red-500 text-white shadow-sm shadow-red-950/40 transition-all hover:scale-[1.02]"
                >
                  <UserPlus className="w-3.5 h-3.5 text-white" />
                  <span>Sign Up</span>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex lg:hidden items-center gap-2">
            <button
              onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
              className="sm:hidden px-2 py-1 rounded text-xs font-semibold bg-slate-800 text-slate-200 border border-slate-700"
            >
              {currentRole}
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-800 bg-slate-950 px-4 pt-3 pb-6 space-y-4">
          {/* Mobile Auth Actions */}
          <div className="pb-3 border-b border-slate-800">
            {mounted && user ? (
              <div className="flex items-center gap-2">
                <Link
                  href="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold shadow-md shadow-red-950/50"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Command Dashboard
                </Link>
                <button
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-300 hover:text-red-400"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-1.5 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-200 hover:bg-slate-800"
                >
                  <LogIn className="w-3.5 h-3.5 text-slate-400" />
                  Sign In
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-1.5 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold shadow-md shadow-red-950/40"
                >
                  <UserPlus className="w-3.5 h-3.5 text-white" />
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          <div className="space-y-1">
            {NAV_LINKS.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    link.highlight
                      ? 'bg-red-600 text-white font-semibold'
                      : isActive
                      ? 'bg-slate-800 text-white font-semibold'
                      : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 text-slate-400" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </div>

          {/* Mobile Role Switcher */}
          <div className="pt-3 border-t border-slate-800">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Switch Active Demo Role
            </div>
            <div className="grid grid-cols-1 gap-1.5">
              {ROLES_LIST.map((r) => {
                const isCurrent = r.role === currentRole;
                const defaultUser = DEFAULT_USERS[r.role];
                return (
                  <button
                    key={r.role}
                    onClick={() => {
                      switchRole(r.role);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs text-left ${
                      isCurrent
                        ? 'bg-slate-800 text-white font-bold border border-slate-700'
                        : 'bg-slate-900/60 text-slate-300 hover:bg-slate-900'
                    }`}
                  >
                    <div>
                      <div className="font-semibold text-white">{r.label}</div>
                      <div className="text-[11px] text-slate-400">{defaultUser.name}</div>
                    </div>
                    {isCurrent && (
                      <span className="text-[10px] text-red-400 font-mono font-bold">
                        ACTIVE
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Emergency Direct Dial for Mobile */}
          <div className="pt-2">
            <a
              href="tel:999"
              className="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg bg-red-700 hover:bg-red-600 text-white text-xs font-bold transition-colors"
            >
              <PhoneCall className="w-4 h-4" />
              Call National Emergency 999
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
