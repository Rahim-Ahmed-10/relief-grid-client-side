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
  Clock,
  LogOut,
  Sparkles,
  Compass,
} from 'lucide-react';
import { useReliefStore } from '@/store/reliefStore';
import { useAuth } from '@/context/AuthContext';
import { Role, DEFAULT_USERS, Permission } from '@/lib/types';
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

const ROLES_SELECT: { role: Role; label: string; badge: string; color: string }[] = [
  { role: 'ADMIN', label: 'System Admin', badge: 'MoDMR National Director', color: 'bg-red-500/20 text-red-400 border-red-500/30' },
  { role: 'COORDINATOR', label: 'Emergency Coordinator', badge: 'Regional Ops Commander', color: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
  { role: 'ORGANIZATION', label: 'Relief Organization', badge: 'BDRCS / BRAC Partner', color: 'bg-purple-500/20 text-purple-400 border-purple-500/30' },
  { role: 'SHELTER_MANAGER', label: 'Shelter Manager', badge: 'Cyclone Killa Commander', color: 'bg-amber-500/20 text-amber-400 border-amber-500/30' },
  { role: 'VOLUNTEER', label: 'Frontline Volunteer', badge: 'Rapid Rescue Swimmer', color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' },
];

function DashboardLayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { currentRole, currentUser, switchRole, stats, activityLogs, emergencyRequests, incidents } = useReliefStore();
  const { user, loading, logout } = useAuth();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDashboardRoute = Boolean(pathname?.startsWith('/dashboard'));

  // Protect dashboard routes: redirect unauthenticated users to /login on client after mount
  useEffect(() => {
    if (isDashboardRoute && mounted && !loading && !user) {
      router.replace('/login');
    }
  }, [isDashboardRoute, mounted, loading, user, router]);

  // If not on a /dashboard route (e.g. public /map, /shelters, /analytics),
  // render children directly without dashboard sidebar or header
  if (!isDashboardRoute) {
    return <>{children}</>;
  }

  // Active role config
  const roleConfig = ROLES_SELECT.find((r) => r.role === currentRole) || ROLES_SELECT[0];

  // Urgent alerts for notification center
  const notifications = useMemo(() => {
    const list: { id: string; title: string; desc: string; type: 'critical' | 'alert' | 'info'; time: string }[] = [];

    // Critical pending requests
    const criticalReqs = emergencyRequests.filter((r) => r.urgency === 'CRITICAL' && r.status === 'PENDING').slice(0, 3);
    for (const req of criticalReqs) {
      list.push({
        id: `notif-req-${req.id}`,
        title: `Critical Relief Request: ${req.category.replace(/_/g, ' ')}`,
        desc: `${req.affectedPeopleCount} people stranded in ${req.location.upazila}, ${req.location.district}.`,
        type: 'critical',
        time: 'Needs immediate triage',
      });
    }

    // Critical incident alerts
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

    // Recent activity logs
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

  return (
    <div className="min-h-screen flex bg-slate-950 text-slate-100 font-sans selection:bg-red-600 selection:text-white">
      {/* ===================================================================
          1. RESPONSIVE SIDEBAR
      =================================================================== */}
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 bg-slate-950 border-r border-slate-800 flex flex-col justify-between transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col flex-1 min-h-0">
          {/* Sidebar Brand Header */}
          <div className="h-16 px-5 border-b border-slate-800 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-red-600 to-amber-600 flex items-center justify-center text-white shadow-md border border-red-500/30 group-hover:scale-105 transition-transform">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-base font-bold text-white tracking-tight">
                    Relief<span className="text-red-500">Grid</span>
                  </span>
                  <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded bg-red-950 text-red-400 border border-red-800/60">
                    OPS
                  </span>
                </div>
                <div className="text-[10px] text-slate-400 font-medium">Command Dashboard</div>
              </div>
            </Link>

            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-900"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Active Operational Context Banner */}
          <div className="px-4 py-2.5 bg-slate-900/60 border-b border-slate-800/80 text-xs">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-mono text-[11px] text-emerald-400 font-semibold">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                COMMAND GRID LIVE
              </span>
              <span className="text-[10px] text-slate-400 font-mono">
                {stats.activeIncidents} Active
              </span>
            </div>
          </div>

          {/* Navigation Links Scrollable Area */}
          <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
            {DASHBOARD_NAV.map((group) => {
              // Filter items based on currentRole
              const visibleItems = group.items.filter(
                (item) => !item.allowedRoles || item.allowedRoles.includes(currentRole)
              );

              if (visibleItems.length === 0) return null;

              return (
                <div key={group.category} className="space-y-1">
                  <div className="px-3 text-[10px] font-bold font-mono uppercase tracking-wider text-slate-400 mb-1">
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
                            ? 'bg-red-600 text-white font-semibold shadow-sm shadow-red-900/30'
                            : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                          <span>{item.label}</span>
                        </div>
                        {item.badge && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-slate-800 text-slate-300">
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

        {/* Sidebar Footer: Active User & Role Controls */}
        <div className="p-3 border-t border-slate-800 bg-slate-900/50 space-y-2">
          {/* Active Role Card */}
          <div className={`p-2.5 rounded-xl border ${roleConfig.color} bg-slate-950/80`}>
            <div className="flex items-center justify-between text-[10px] font-mono uppercase font-bold tracking-wider mb-1">
              <span>Operating Role</span>
              <span className="text-red-400 font-bold">{currentRole}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center flex-shrink-0 overflow-hidden">
                {currentUser.avatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={currentUser.avatar} alt={currentUser.name} className="w-full h-full object-cover" />
                ) : (
                  <UserCheck className="w-3.5 h-3.5 text-white" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-white truncate">{user?.name || currentUser.name}</div>
                <div className="text-[10px] text-slate-400 truncate">{user?.district || currentUser.badge || currentUser.district}</div>
              </div>
            </div>
          </div>

          {/* Quick Helpline & Public Site Navigation */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <a
              href="tel:999"
              className="py-1.5 px-2 rounded-lg bg-red-950/60 hover:bg-red-900/60 border border-red-800/60 text-red-300 font-mono font-bold text-center flex items-center justify-center gap-1"
            >
              <PhoneCall className="w-3 h-3 text-red-400" />
              999 Call
            </a>
            <Link
              href="/"
              className="py-1.5 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-center flex items-center justify-center gap-1"
            >
              Public Site
              <ExternalLink className="w-3 h-3 text-slate-400" />
            </Link>
          </div>

          {/* Sign Out of Ops */}
          <button
            onClick={() => {
              logout();
              router.push('/login');
            }}
            className="w-full py-1.5 px-2 rounded-lg bg-slate-900/90 hover:bg-red-950/80 border border-slate-800 hover:border-red-800/60 text-slate-400 hover:text-red-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out of Ops</span>
          </button>
        </div>
      </aside>

      {/* ===================================================================
          2. DASHBOARD MAIN SHELL (TOPBAR + CONTENT)
      =================================================================== */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-72">
        {/* Topbar */}
        <header className="sticky top-0 z-30 h-16 border-b border-slate-800 bg-slate-950/90 backdrop-blur-md px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          {/* Left: Mobile Toggle & Page Context */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-900"
              aria-label="Open sidebar menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-white tracking-tight">
                  National Response Operations Center
                </span>
                <span className="hidden md:inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono bg-red-950 text-red-400 border border-red-900/60">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
                  LEVEL 3 INUNDATION
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                Sylhet, Sunamganj, Feni, Kurigram & Coastal Relief Corridors
              </p>
            </div>
          </div>

          {/* Right: Role Switcher & Notification Popover & Avatar */}
          <div className="flex items-center gap-3">
            {/* Quick Role Switcher Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setRoleDropdownOpen(!roleDropdownOpen);
                  setNotificationsOpen(false);
                }}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all ${roleConfig.color} hover:brightness-110`}
                title="Switch Operational Role"
              >
                <Radio className="w-3.5 h-3.5 animate-pulse" />
                <span className="hidden sm:inline font-mono text-[10px] uppercase opacity-75">Role:</span>
                <span className="text-white font-bold">{currentRole}</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-70" />
              </button>

              {roleDropdownOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setRoleDropdownOpen(false)} />
                  <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl p-2 z-50 text-slate-100">
                    <div className="px-3 py-2 border-b border-slate-800">
                      <div className="text-xs font-bold text-white">Switch Operational Perspective</div>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Navigation, store validation, and KPIs reconfigure instantly.
                      </p>
                    </div>
                    <div className="py-1 space-y-1">
                      {ROLES_SELECT.map((r) => {
                        const isCurrent = r.role === currentRole;
                        const user = DEFAULT_USERS[r.role];
                        return (
                          <button
                            key={r.role}
                            onClick={() => {
                              switchRole(r.role);
                              setRoleDropdownOpen(false);
                            }}
                            className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-colors flex items-start gap-2.5 ${
                              isCurrent
                                ? 'bg-slate-800 text-white border border-slate-700'
                                : 'hover:bg-slate-800/60 text-slate-300'
                            }`}
                          >
                            <span className={`w-2 h-2 rounded-full mt-1.5 ${isCurrent ? 'bg-red-400' : 'bg-slate-600'}`} />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between">
                                <span className="font-bold text-white">{r.label}</span>
                                {isCurrent && <span className="text-[10px] font-mono text-red-400 font-bold">ACTIVE</span>}
                              </div>
                              <p className="text-[11px] text-slate-400 truncate">{user.name}</p>
                              <p className="text-[10px] text-slate-400">{r.badge}</p>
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
                onClick={() => {
                  setNotificationsOpen(!notificationsOpen);
                  setRoleDropdownOpen(false);
                }}
                className="relative p-2 rounded-xl text-slate-300 hover:text-white bg-slate-900 hover:bg-slate-800 border border-slate-800 transition-colors"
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
                  <div className="fixed inset-0 z-40" onClick={() => setNotificationsOpen(false)} />
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl p-3 z-50 text-slate-100">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                      <div className="flex items-center gap-1.5">
                        <Bell className="w-4 h-4 text-red-400" />
                        <span className="text-xs font-bold text-white">Operations Priority Alerts</span>
                      </div>
                      <span className="text-[10px] font-mono font-semibold text-slate-400">
                        {notifications.length} Unresolved
                      </span>
                    </div>

                    <div className="py-2 max-h-80 overflow-y-auto space-y-2">
                      {notifications.map((item) => (
                        <div
                          key={item.id}
                          className={`p-2.5 rounded-xl border text-xs ${
                            item.type === 'critical'
                              ? 'bg-red-950/40 border-red-500/30'
                              : item.type === 'alert'
                              ? 'bg-amber-950/40 border-amber-500/30'
                              : 'bg-slate-950/60 border-slate-800'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-bold text-white text-[11px] truncate">{item.title}</span>
                            <span className="text-[9px] font-mono text-slate-400">{item.time}</span>
                          </div>
                          <p className="text-[11px] text-slate-300 leading-snug">{item.desc}</p>
                        </div>
                      ))}
                    </div>

                    <div className="pt-2 border-t border-slate-800 text-center">
                      <Link
                        href="/dashboard#audit"
                        onClick={() => setNotificationsOpen(false)}
                        className="text-[11px] font-semibold text-red-400 hover:text-red-300"
                      >
                        View Full Master Audit Log Feed →
                      </Link>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* User Profile Pill & Topbar Sign Out */}
            <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-slate-800">
              <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center overflow-hidden">
                {currentUser.avatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={currentUser.avatar} alt={currentUser.name} className="w-full h-full object-cover" />
                ) : (
                  <UserCheck className="w-4 h-4 text-white" />
                )}
              </div>
              <div className="text-left text-xs leading-tight">
                <div className="font-bold text-white truncate max-w-[120px]">{user?.name ? user.name.split(' ')[0] : currentUser.name.split(' ')[0]}</div>
                <div className="text-[10px] text-slate-400 font-mono truncate max-w-[120px]">{user?.role?.toUpperCase() || currentRole}</div>
              </div>
              <button
                onClick={() => {
                  logout();
                  router.push('/login');
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-900 border border-transparent hover:border-slate-800 transition-colors ml-1"
                title="Sign Out of Operations"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 bg-slate-950">{children}</main>
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-950 text-slate-100" />}>
      <DashboardLayoutContent>{children}</DashboardLayoutContent>
    </Suspense>
  );
}
