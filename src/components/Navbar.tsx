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
  User,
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
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!logoutModalOpen && !accountMenuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (logoutModalOpen && !isLoggingOut) {
          setLogoutModalOpen(false);
        } else {
          setAccountMenuOpen(false);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [logoutModalOpen, accountMenuOpen, isLoggingOut]);

  const userRoleNormalized = user?.role ? (user.role.toUpperCase() as Role) : undefined;
  const effectiveRole: Role =
    mounted && userRoleNormalized ? userRoleNormalized : currentRole;

  const activeRole =
    ROLES_LIST.find((r) => r.role === effectiveRole) || ROLES_LIST[0];

  const isAuthenticated = Boolean(mounted && user);

  const handleConfirmLogout = async () => {
    try {
      setIsLoggingOut(true);
      await Promise.resolve(logout());
      setLogoutModalOpen(false);
      setAccountMenuOpen(false);
      setMobileMenuOpen(false);
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-50 w-full bg-white/95 backdrop-blur-xl border-b border-slate-200 shadow-xs overflow-x-clip">
        {/* Slim Live Alert Strip */}
        <div className="bg-red-50 border-b border-red-200/80">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 h-8 flex items-center justify-between gap-2 text-[11px] sm:text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-red-100 border border-red-200 text-red-700 font-semibold tracking-wide whitespace-nowrap">
                <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-ping" />
                LIVE OPS
              </span>
              <span className="text-slate-700 font-medium truncate">
                Level 3 Flood &amp; Coastal Response — Sylhet, Feni, Kurigram &amp; Khulna
              </span>
            </div>

            <div className="flex items-center gap-3 flex-shrink-0">
              <span className="hidden md:inline-flex items-center gap-1.5 text-slate-600 whitespace-nowrap">
                <strong className="text-slate-900 font-semibold">{stats.activeIncidents}</strong> Active Alerts
              </span>
              <a
                href="tel:999"
                className="inline-flex items-center gap-1.5 text-red-700 hover:text-red-900 font-semibold transition-colors whitespace-nowrap"
              >
                <PhoneCall className="w-3 h-3 text-red-600" />
                <span>Emergency: 999 / 1090</span>
              </a>
            </div>
          </div>
        </div>

        {/* Main Navigation Bar */}
        <div className="max-w-7xl mx-auto px-3 sm:px-6">
          <div className="flex items-center justify-between h-16 gap-2 xl:gap-4">
            {/* Brand Logo */}
            <Link href="/" className="flex items-center gap-2.5 flex-shrink-0 group">
              <div className="relative w-9 h-9 rounded-xl bg-gradient-to-tr from-red-600 to-orange-500 flex items-center justify-center shadow-sm ring-1 ring-red-700/10 group-hover:scale-105 transition-transform">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className="text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
                    Relief<span className="text-red-600">Grid</span>
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                    BD
                  </span>
                </div>
                <span className="text-[11px] text-slate-500 leading-none hidden sm:block whitespace-nowrap">
                  Crisis Command Network
                </span>
              </div>
            </Link>

            {/* Center Navigation Links */}
            <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1 min-w-0">
              {NAV_LINKS.map((link) => {
                const Icon = link.icon;
                const isActive = pathname === link.href;

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`relative inline-flex items-center gap-1.5 px-2.5 xl:px-3 py-2 rounded-lg text-[13px] font-medium whitespace-nowrap transition-all ${
                      isActive
                        ? 'text-slate-900 bg-slate-100 font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                    }`}
                  >
                    <Icon
                      className={`w-3.5 h-3.5 xl:w-4 xl:h-4 flex-shrink-0 ${
                        isActive ? 'text-red-600' : 'text-slate-500'
                      }`}
                    />
                    <span>{link.label}</span>
                    {isActive && (
                      <span className="absolute bottom-0 left-2.5 right-2.5 h-[2px] rounded-full bg-gradient-to-r from-red-600 to-orange-500" />
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Right: Clean Action Cluster + Single Popup Menu */}
            <div className="hidden md:flex items-center gap-2.5 flex-shrink-0">
              <Link
                href="/report-incident"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[13px] font-semibold bg-red-600 hover:bg-red-700 text-white shadow-xs whitespace-nowrap transition-all"
              >
                <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                <span>Report Incident</span>
              </Link>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((prev) => !prev)}
                  className="inline-flex items-center gap-2 pl-2.5 pr-3 py-1.5 rounded-full bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 shadow-2xs transition-all cursor-pointer"
                  aria-expanded={accountMenuOpen}
                  aria-haspopup="menu"
                >
                  <span className="relative flex items-center justify-center w-7 h-7 rounded-full bg-slate-900 text-white text-xs font-bold">
                    {isAuthenticated && user?.name ? (
                      user.name.charAt(0).toUpperCase()
                    ) : (
                      <User className="w-3.5 h-3.5" />
                    )}
                    <span
                      className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full ring-2 ring-white ${activeRole.dot}`}
                    />
                  </span>

                  <div className="text-left leading-tight">
                    <div className="text-xs font-semibold text-slate-900 whitespace-nowrap">
                      {isAuthenticated ? activeRole.label : 'Account'}
                    </div>
                  </div>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-slate-500 transition-transform ${
                      accountMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {accountMenuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setAccountMenuOpen(false)}
                    />
                    <div
                      role="menu"
                      className="absolute right-0 mt-2 w-72 rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden z-50"
                    >
                      {isAuthenticated ? (
                        <>
                          {/* User Info Header */}
                          <div className="px-4 py-3 bg-slate-50 border-b border-slate-200">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-bold text-slate-900 truncate">
                                {user?.name || activeRole.label}
                              </span>
                              <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700">
                                <span className={`w-1.5 h-1.5 rounded-full ${activeRole.dot}`} />
                                {activeRole.label}
                              </span>
                            </div>
                            {user?.email && (
                              <p className="text-xs text-slate-500 truncate mt-0.5">
                                {user.email}
                              </p>
                            )}
                          </div>

                          {/* Menu Items */}
                          <div className="p-1.5 space-y-0.5">
                            <Link
                              href="/dashboard"
                              onClick={() => setAccountMenuOpen(false)}
                              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                            >
                              <LayoutDashboard className="w-4 h-4 text-slate-500" />
                              <span>Command Dashboard</span>
                            </Link>
                          </div>

                          <div className="p-1.5 border-t border-slate-200">
                            <button
                              type="button"
                              onClick={() => {
                                setAccountMenuOpen(false);
                                setLogoutModalOpen(true);
                              }}
                              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
                            >
                              <LogOut className="w-4 h-4" />
                              <span>Sign Out</span>
                            </button>
                          </div>
                        </>
                      ) : (
                        <>
                          {/* Role Switcher */}
                          <div className="px-3.5 py-2.5 border-b border-slate-200 bg-slate-50/70">
                            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                              <Sparkles className="w-3.5 h-3.5 text-red-600" />
                              <span>Demo Operational Role</span>
                            </div>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              Switch role or sign in to your account
                            </p>
                          </div>

                          <div className="p-1.5 max-h-60 overflow-y-auto space-y-0.5">
                            {ROLES_LIST.map((r) => {
                              const isCurrent = r.role === currentRole;
                              const defaultUser = DEFAULT_USERS[r.role];
                              return (
                                <button
                                  type="button"
                                  key={r.role}
                                  onClick={() => {
                                    switchRole(r.role);
                                    setAccountMenuOpen(false);
                                  }}
                                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left transition-colors ${
                                    isCurrent
                                      ? 'bg-slate-100 text-slate-900'
                                      : 'text-slate-700 hover:bg-slate-50'
                                  }`}
                                >
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <span className={`w-2 h-2 rounded-full flex-shrink-0 ${r.dot}`} />
                                    <div className="truncate">
                                      <div className="flex items-center gap-2">
                                        <span className="text-xs font-semibold text-slate-900">
                                          {r.label}
                                        </span>
                                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-600">
                                          {r.badge}
                                        </span>
                                      </div>
                                      <p className="text-[11px] text-slate-500 truncate">
                                        {defaultUser.name}
                                      </p>
                                    </div>
                                  </div>
                                  {isCurrent && (
                                    <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                                  )}
                                </button>
                              );
                            })}
                          </div>

                          <div className="p-2 border-t border-slate-200 grid grid-cols-2 gap-1.5 bg-slate-50/60">
                            <Link
                              href="/login"
                              onClick={() => setAccountMenuOpen(false)}
                              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-100 transition-colors"
                            >
                              <LogIn className="w-3.5 h-3.5" />
                              <span>Sign In</span>
                            </Link>
                            <Link
                              href="/register"
                              onClick={() => setAccountMenuOpen(false)}
                              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 transition-colors"
                            >
                              <UserPlus className="w-3.5 h-3.5" />
                              <span>Sign Up</span>
                            </Link>
                          </div>
                        </>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Mobile Hamburger */}
            <div className="flex md:hidden items-center gap-2 flex-shrink-0">
              <Link
                href="/report-incident"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-red-600 text-white whitespace-nowrap"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Report</span>
              </Link>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-lg text-slate-700 hover:text-slate-900 bg-slate-100 border border-slate-200"
                aria-label="Toggle Menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-slate-200 px-4 py-5 space-y-4 shadow-lg">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {NAV_LINKS.map((link) => {
                const Icon = link.icon;
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-medium ${
                      isActive
                        ? 'bg-slate-100 text-slate-900 font-semibold'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'text-red-600' : 'text-slate-500'}`} />
                    <span>{link.label}</span>
                  </Link>
                );
              })}
            </div>

            <div className="pt-3 border-t border-slate-200">
              {isAuthenticated ? (
                <div className="flex items-center gap-2">
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-semibold"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    <span>Dashboard ({activeRole.label})</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => setLogoutModalOpen(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-red-50 border border-red-200 text-sm font-semibold text-red-700 hover:bg-red-100 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Logout</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-slate-100 border border-slate-200 text-sm font-medium text-slate-800"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>Sign In</span>
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-semibold"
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

      {/* Logout Confirmation Modal */}
      {logoutModalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="logout-modal-title"
          onClick={() => {
            if (!isLoggingOut) setLogoutModalOpen(false);
          }}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-xl bg-red-50 border border-red-200 flex items-center justify-center flex-shrink-0">
                  <LogOut className="w-5 h-5 text-red-600" />
                </div>

                <div className="flex-1 min-w-0">
                  <h2
                    id="logout-modal-title"
                    className="text-lg font-bold text-slate-900 tracking-tight"
                  >
                    Sign out of ReliefGrid?
                  </h2>
                  <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                    You will end your current{' '}
                    <span className="font-semibold text-slate-900">{activeRole.label}</span>{' '}
                    session
                    {user?.email ? (
                      <>
                        {' '}
                        (<span className="text-slate-700">{user.email}</span>)
                      </>
                    ) : null}
                    . Unsaved form changes on this page may be lost.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setLogoutModalOpen(false)}
                  disabled={isLoggingOut}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors disabled:opacity-50"
                  aria-label="Close modal"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setLogoutModalOpen(false)}
                disabled={isLoggingOut}
                className="px-4 py-2 rounded-lg text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 transition-colors disabled:opacity-50 cursor-pointer"
              >
                Stay Signed In
              </button>
              <button
                type="button"
                onClick={handleConfirmLogout}
                disabled={isLoggingOut}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-red-600 hover:bg-red-700 shadow-xs transition-colors disabled:opacity-60 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>{isLoggingOut ? 'Signing out...' : 'Sign Out'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}