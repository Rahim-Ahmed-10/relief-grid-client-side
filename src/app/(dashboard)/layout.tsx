'use client';

import React, { useState, useEffect, useMemo, Suspense } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Shield,
  LayoutDashboard,
  MapPin,
  AlertTriangle,
  HeartHandshake,
  Building2,
  Box,
  Users,
  PieChart,
  Bell,
  Menu,
  X,
  Radio,
  ChevronDown,
  PhoneCall,
  UserCheck,
  CheckCircle2,
  ExternalLink,
  LogOut,
  Sparkles,
  Check,
} from 'lucide-react';
import { useReliefStore } from '@/store/reliefStore';
import { useAuth } from '@/context/AuthContext';
import { Role, DEFAULT_USERS } from '@/lib/types';
import { formatNumber } from '@/lib/format';

interface NavItem {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  badge?: string;
  allowedRoles?: Role[];
}

const DASHBOARD_NAV: { category: string; items: NavItem[] }[] = [
  {
    category: 'Operations Command',
    items: [
      { href: '/dashboard', label: 'Dashboard Overview', icon: LayoutDashboard },
      { href: '/dashboard/map', label: 'Live Incident Map', icon: MapPin },
      { href: '/report-incident', label: 'Report New Incident', icon: AlertTriangle },
      { href: '/request-relief', label: 'Request Relief Aid', icon: HeartHandshake },
    ],
  },
  {
    category: 'Relief Logistics & Stock',
    items: [
      {
        href: '/dashboard#resources',
        label: 'Warehouse Supplies',
        icon: Box,
        allowedRoles: ['ADMIN', 'COORDINATOR', 'ORGANIZATION'],
      },
      {
        href: '/dashboard#allocations',
        label: 'Supply Dispatches',
        icon: Sparkles,
        allowedRoles: ['ADMIN', 'COORDINATOR', 'ORGANIZATION'],
      },
    ],
  },
  {
    category: 'Shelters & Safe Havens',
    items: [
      {
        href: '/dashboard/shelters',
        label: 'Shelter Directory',
        icon: Building2,
        allowedRoles: ['ADMIN', 'COORDINATOR', 'SHELTER_MANAGER'],
      },
      {
        href: '/dashboard#shelters',
        label: 'Capacity & Occupancy',
        icon: Building2,
        allowedRoles: ['ADMIN', 'COORDINATOR', 'SHELTER_MANAGER'],
      },
    ],
  },
  {
    category: 'Field Teams & Volunteers',
    items: [
      {
        href: '/dashboard#tasks',
        label: 'Assigned Field Tasks',
        icon: CheckCircle2,
        allowedRoles: ['VOLUNTEER', 'COORDINATOR', 'ADMIN'],
      },
      {
        href: '/dashboard#teams',
        label: 'Rescue Flotillas & Teams',
        icon: Users,
        allowedRoles: ['ADMIN', 'COORDINATOR', 'ORGANIZATION'],
      },
    ],
  },
  {
    category: 'Strategic Intelligence',
    items: [
      {
        href: '/dashboard/analytics',
        label: 'Analytics & Trends',
        icon: PieChart,
        allowedRoles: ['ADMIN', 'COORDINATOR', 'ORGANIZATION', 'SHELTER_MANAGER'],
      },
      {
        href: '/dashboard#audit',
        label: 'Platform Audit Feed',
        icon: Radio,
        allowedRoles: ['ADMIN', 'COORDINATOR'],
      },
    ],
  },
];

const ROLES_SELECT: { role: Role; label: string; badge: string; color: string; dot: string }[] = [
  {
    role: 'ADMIN',
    label: 'System Admin',
    badge: 'MoDMR National Director',
    color: 'bg-red-50 text-red-700 border-red-200',
    dot: 'bg-rose-500',
  },
  {
    role: 'COORDINATOR',
    label: 'Emergency Coordinator',
    badge: 'Regional Ops Commander',
    color: 'bg-blue-50 text-blue-700 border-blue-200',
    dot: 'bg-sky-500',
  },
  {
    role: 'ORGANIZATION',
    label: 'Relief Organization',
    badge: 'BDRCS / BRAC Partner',
    color: 'bg-purple-50 text-purple-700 border-purple-200',
    dot: 'bg-violet-500',
  },
  {
    role: 'SHELTER_MANAGER',
    label: 'Shelter Manager',
    badge: 'Cyclone Killa Commander',
    color: 'bg-amber-50 text-amber-800 border-amber-200',
    dot: 'bg-amber-500',
  },
  {
    role: 'VOLUNTEER',
    label: 'Frontline Volunteer',
    badge: 'Rapid Rescue Swimmer',
    color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dot: 'bg-emerald-500',
  },
];

function DashboardLayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { currentRole, currentUser, switchRole, stats, activityLogs, emergencyRequests, incidents } =
    useReliefStore();
  const { user, loading, logout } = useAuth();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDashboardRoute = Boolean(pathname?.startsWith('/dashboard'));

  useEffect(() => {
    if (isDashboardRoute && mounted && !loading && !user) {
      router.replace('/login');
    }
  }, [isDashboardRoute, mounted, loading, user, router]);

  useEffect(() => {
    if (!logoutModalOpen && !roleDropdownOpen && !notificationsOpen && !accountMenuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (logoutModalOpen && !isLoggingOut) {
          setLogoutModalOpen(false);
        } else {
          setRoleDropdownOpen(false);
          setNotificationsOpen(false);
          setAccountMenuOpen(false);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [logoutModalOpen, roleDropdownOpen, notificationsOpen, accountMenuOpen, isLoggingOut]);

  if (!isDashboardRoute) {
    return <>{children}</>;
  }

  const userRoleNormalized = user?.role ? (user.role.toUpperCase() as Role) : undefined;
  const effectiveRole: Role = mounted && userRoleNormalized ? userRoleNormalized : currentRole;
  const roleConfig = ROLES_SELECT.find((r) => r.role === effectiveRole) || ROLES_SELECT[0];

  const notifications = useMemo(() => {
    const list: {
      id: string;
      title: string;
      desc: string;
      type: 'critical' | 'alert' | 'info';
      time: string;
    }[] = [];

    const criticalReqs = emergencyRequests
      .filter((r) => r.urgency === 'CRITICAL' && r.status === 'PENDING')
      .slice(0, 3);
    for (const req of criticalReqs) {
      list.push({
        id: `notif-req-${req.id}`,
        title: `Critical Relief Request: ${req.category.replace(/_/g, ' ')}`,
        desc: `${req.affectedPeopleCount} people stranded in ${req.location.upazila}, ${req.location.district}.`,
        type: 'critical',
        time: 'Needs immediate triage',
      });
    }

    const criticalIncidents = incidents.filter((i) => i.severity === 'CRITICAL').slice(0, 2);
    for (const inc of criticalIncidents) {
      list.push({
        id: `notif-inc-${inc.id}`,
        title: `Red Alert: ${inc.title}`,
        desc: `${inc.location.district} - ${formatNumber(inc.affectedPeopleCount)} affected, water rising.`,
        type: 'alert',
        time: 'Escalated',
      });
    }

    for (const log of activityLogs.slice(0, 3)) {
      list.push({
        id: `notif-log-${log.id}`,
        title: `${log.userName} (${log.userRole})`,
        desc: typeof log.details === 'string' ? log.details : JSON.stringify(log.details),
        type: 'info',
        time: log.timestamp.slice(11, 16) + ' UTC',
      });
    }

    return list;
  }, [emergencyRequests, incidents, activityLogs]);

  const handleConfirmLogout = async () => {
    try {
      setIsLoggingOut(true);
      await Promise.resolve(logout());
      setLogoutModalOpen(false);
      setAccountMenuOpen(false);
      setSidebarOpen(false);
      router.push('/login');
    } finally {
      setIsLoggingOut(false);
    }
  };

  const displayName = user?.name || currentUser.name;
  const displayDistrict = user?.district || currentUser.badge || currentUser.district;

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900 font-sans selection:bg-red-600 selection:text-white">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 bg-white border-r border-slate-200 flex flex-col justify-between shadow-sm transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col flex-1 min-h-0">
          {/* Sidebar Brand Header */}
          <div className="h-16 px-5 border-b border-slate-200 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-red-600 to-amber-500 flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-base font-bold text-slate-900 tracking-tight">
                    Relief<span className="text-red-600">Grid</span>
                  </span>
                  <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-red-50 text-red-700 border border-red-200">
                    OPS
                  </span>
                </div>
                <div className="text-[10px] text-slate-500 font-medium">Command Dashboard</div>
              </div>
            </Link>

            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Active Operational Context Banner */}
          <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 text-xs">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-mono text-[11px] text-emerald-700 font-semibold">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                COMMAND GRID LIVE
              </span>
              <span className="text-[10px] text-slate-500 font-mono">
                {stats.activeIncidents} Active
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
            {DASHBOARD_NAV.map((group) => {
              const visibleItems = group.items.filter(
                (item) => !item.allowedRoles || item.allowedRoles.includes(currentRole)
              );

              if (visibleItems.length === 0) return null;

              return (
                <div key={group.category} className="space-y-1">
                  <div className="px-3 text-[10px] font-bold font-mono uppercase tracking-wider text-slate-500 mb-1">
                    {group.category}
                  </div>
                  {visibleItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href;

                    return (
                      <Link
                        key={item.href + item.label}
                        href={item.href}
                        onClick={() => setSidebarOpen(false)}
                        className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                          isActive
                            ? 'bg-red-600 text-white font-semibold shadow-sm'
                            : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <Icon
                            className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-500'}`}
                          />
                          <span>{item.label}</span>
                        </div>
                        {item.badge && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-slate-100 text-slate-700">
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="p-3 border-t border-slate-200 bg-slate-50 space-y-2">
          <div className="p-2.5 rounded-xl border border-slate-200 bg-white shadow-2xs">
            <div className="flex items-center justify-between text-[10px] font-mono uppercase font-bold tracking-wider mb-1.5">
              <span className="text-slate-500">Operating Role</span>
              <span className={`px-1.5 py-0.5 rounded border ${roleConfig.color}`}>
                {effectiveRole}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="relative w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center flex-shrink-0 overflow-hidden">
                {currentUser.avatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={currentUser.avatar}
                    alt={displayName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <UserCheck className="w-4 h-4 text-slate-700" />
                )}
                <span
                  className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full ring-2 ring-white ${roleConfig.dot}`}
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-slate-900 truncate">{displayName}</div>
                <div className="text-[10px] text-slate-500 truncate">{displayDistrict}</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <a
              href="tel:999"
              className="py-1.5 px-2 rounded-lg bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 font-mono font-bold text-center flex items-center justify-center gap-1 transition-colors"
            >
              <PhoneCall className="w-3 h-3 text-red-600" />
              999 Call
            </a>
            <Link
              href="/"
              className="py-1.5 px-2 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-slate-800 font-medium text-center flex items-center justify-center gap-1 transition-colors"
            >
              Public Site
              <ExternalLink className="w-3 h-3 text-slate-500" />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setLogoutModalOpen(true)}
            className="w-full py-2 px-3 rounded-lg bg-white hover:bg-red-50 border border-slate-200 hover:border-red-200 text-slate-700 hover:text-red-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out of Ops</span>
          </button>
        </div>
      </aside>

      {/* Main Shell */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-72">
        {/* Topbar */}
        <header className="sticky top-0 z-30 h-16 border-b border-slate-200 bg-white/95 backdrop-blur-md px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 shadow-2xs">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              aria-label="Open sidebar menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-slate-900 tracking-tight truncate">
                  National Response Operations Center
                </span>
                <span className="hidden md:inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono bg-red-50 text-red-700 border border-red-200 font-semibold whitespace-nowrap">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-ping" />
                  LEVEL 3 INUNDATION
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block truncate">
                Sylhet, Sunamganj, Feni, Kurigram &amp; Coastal Relief Corridors
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-shrink-0">
            {/* Role Switcher Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setRoleDropdownOpen((prev) => !prev);
                  setNotificationsOpen(false);
                  setAccountMenuOpen(false);
                }}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${roleConfig.color} hover:brightness-95 shadow-2xs`}
                title="Switch Operational Role"
              >
                <Radio className="w-3.5 h-3.5 animate-pulse" />
                <span className="hidden sm:inline font-mono text-[10px] uppercase opacity-75">
                  Role:
                </span>
                <span className="text-slate-900 font-bold">{currentRole}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 opacity-70 transition-transform ${
                    roleDropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {roleDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setRoleDropdownOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-slate-200 bg-white shadow-xl p-2 z-50 text-slate-900">
                    <div className="px-3 py-2 border-b border-slate-200">
                      <div className="text-xs font-bold text-slate-900">
                        Switch Operational Perspective
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Navigation, store validation, and KPIs reconfigure instantly.
                      </p>
                    </div>
                    <div className="py-1 space-y-1">
                      {ROLES_SELECT.map((r) => {
                        const isCurrent = r.role === currentRole;
                        const defaultUser = DEFAULT_USERS[r.role];
                        return (
                          <button
                            type="button"
                            key={r.role}
                            onClick={() => {
                              switchRole(r.role);
                              setRoleDropdownOpen(false);
                            }}
                            className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-colors flex items-start gap-2.5 cursor-pointer ${
                              isCurrent
                                ? 'bg-slate-100 text-slate-900 border border-slate-200'
                                : 'hover:bg-slate-50 text-slate-700'
                            }`}
                          >
                            <span className={`w-2 h-2 rounded-full mt-1.5 ${r.dot}`} />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between">
                                <span className="font-bold text-slate-900">{r.label}</span>
                                {isCurrent && (
                                  <Check className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                                )}
                              </div>
                              <p className="text-[11px] text-slate-600 truncate">
                                {defaultUser.name}
                              </p>
                              <p className="text-[10px] text-slate-500">{r.badge}</p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Notification Popover */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotificationsOpen((prev) => !prev);
                  setRoleDropdownOpen(false);
                  setAccountMenuOpen(false);
                }}
                className="relative p-2 rounded-xl text-slate-600 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 border border-slate-200 transition-colors cursor-pointer"
                aria-label="View notifications"
              >
                <Bell className="w-4 h-4" />
                {notifications.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-600 text-white font-mono text-[9px] font-bold flex items-center justify-center animate-pulse">
                    {notifications.length}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setNotificationsOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-slate-200 bg-white shadow-xl p-3 z-50 text-slate-900">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                      <div className="flex items-center gap-1.5">
                        <Bell className="w-4 h-4 text-red-600" />
                        <span className="text-xs font-bold text-slate-900">
                          Operations Priority Alerts
                        </span>
                      </div>
                      <span className="text-[10px] font-mono font-semibold text-slate-500">
                        {notifications.length} Unresolved
                      </span>
                    </div>

                    <div className="py-2 max-h-80 overflow-y-auto space-y-2">
                      {notifications.map((item) => (
                        <div
                          key={item.id}
                          className={`p-2.5 rounded-xl border text-xs ${
                            item.type === 'critical'
                              ? 'bg-red-50 border-red-200'
                              : item.type === 'alert'
                              ? 'bg-amber-50 border-amber-200'
                              : 'bg-slate-50 border-slate-200'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-bold text-slate-900 text-[11px] truncate">
                              {item.title}
                            </span>
                            <span className="text-[9px] font-mono text-slate-500">{item.time}</span>
                          </div>
                          <p className="text-[11px] text-slate-600 leading-snug">{item.desc}</p>
                        </div>
                      ))}
                    </div>

                    <div className="pt-2 border-t border-slate-200 text-center">
                      <Link
                        href="/dashboard#audit"
                        onClick={() => setNotificationsOpen(false)}
                        className="text-[11px] font-semibold text-red-600 hover:text-red-700"
                      >
                        View Full Master Audit Log Feed →
                      </Link>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Consolidated User Profile Popup Menu */}
            <div className="relative pl-1 border-l border-slate-200">
              <button
                type="button"
                onClick={() => {
                  setAccountMenuOpen((prev) => !prev);
                  setRoleDropdownOpen(false);
                  setNotificationsOpen(false);
                }}
                className="inline-flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-full bg-white hover:bg-slate-50 border border-slate-200 shadow-2xs transition-all cursor-pointer"
                aria-expanded={accountMenuOpen}
                aria-haspopup="menu"
              >
                <div className="relative w-7 h-7 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center overflow-hidden">
                  {currentUser.avatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={currentUser.avatar}
                      alt={displayName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    displayName.charAt(0).toUpperCase()
                  )}
                  <span
                    className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full ring-2 ring-white ${roleConfig.dot}`}
                  />
                </div>
                <span className="hidden sm:inline text-xs font-semibold text-slate-900 max-w-[100px] truncate">
                  {displayName.split(' ')[0]}
                </span>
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
                    className="absolute right-0 mt-2 w-64 rounded-2xl border border-slate-200 bg-white shadow-xl overflow-hidden z-50 text-slate-900"
                  >
                    <div className="px-4 py-3 bg-slate-50 border-b border-slate-200">
                      <div className="text-sm font-bold text-slate-900 truncate">{displayName}</div>
                      {user?.email && (
                        <div className="text-xs text-slate-500 truncate mt-0.5">{user.email}</div>
                      )}
                      <div className="mt-1.5 inline-flex items-center gap-1.5 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700">
                        <span className={`w-1.5 h-1.5 rounded-full ${roleConfig.dot}`} />
                        {effectiveRole}
                      </div>
                    </div>

                    <div className="p-1.5 space-y-0.5">
                      <Link
                        href="/"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                      >
                        <span>Public Site</span>
                        <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                      </Link>
                    </div>

                    <div className="p-1.5 border-t border-slate-200">
                      <button
                        type="button"
                        onClick={() => {
                          setAccountMenuOpen(false);
                          setLogoutModalOpen(true);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign Out of Ops</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 bg-slate-50">{children}</main>
      </div>

      {/* Logout Confirmation Modal */}
      {logoutModalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ops-logout-modal-title"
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
                    id="ops-logout-modal-title"
                    className="text-lg font-bold text-slate-900 tracking-tight"
                  >
                    Sign out of Operations?
                  </h2>
                  <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                    You will end your current{' '}
                    <span className="font-semibold text-slate-900">{roleConfig.label}</span>{' '}
                    session
                    {user?.email ? (
                      <>
                        {' '}
                        (<span className="text-slate-700">{user.email}</span>)
                      </>
                    ) : null}
                    . Unsaved command updates on this page may be lost.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setLogoutModalOpen(false)}
                  disabled={isLoggingOut}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors disabled:opacity-50 cursor-pointer"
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
    </div>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50 text-slate-900" />}>
      <DashboardLayoutContent>{children}</DashboardLayoutContent>
    </Suspense>
  );
}