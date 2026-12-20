'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  HeartHandshake,
  Shield,
  Building2,
  Box,
  Users,
  MapPin,
  Clock,
  Radio,
  PhoneCall,
  Activity,
  ArrowRight,
  Waves,
  Flame,
  CheckCircle2,
  LifeBuoy,
  UserCheck,
  Compass,
} from 'lucide-react';
import { useReliefStore } from '@/store/reliefStore';
import { sortIncidentsByPriority, getPriorityBadgeColor } from '@/lib/priority';
import { Role, DEFAULT_USERS, DisasterType } from '@/lib/types';
import { formatNumber, formatIsoDate, formatIsoTime } from '@/lib/format';

export default function HomePage() {
  const {
    currentRole,
    switchRole,
    stats,
    incidents,
    activityLogs,
  } = useReliefStore();

  const [selectedRoleTab, setSelectedRoleTab] = useState<Role>(currentRole);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Top 6 highest priority incidents
  const highPriorityIncidents = useMemo(() => {
    return sortIncidentsByPriority(incidents, 'desc').slice(0, 6);
  }, [incidents]);

  // Icon mapping for disaster types
  const getDisasterIcon = (type: DisasterType) => {
    switch (type) {
      case 'FLASH_FLOOD':
      case 'FLOOD':
        return Waves;
      case 'CYCLONE':
      case 'STORM_SURGE':
        return Compass;
      case 'FIRE':
        return Flame;
      default:
        return AlertTriangle;
    }
  };

  const rolesData: {
    role: Role;
    title: string;
    persona: string;
    tagline: string;
    focus: string;
    color: string;
    accentBg: string;
    border: string;
    responsibilities: string[];
    keyPermissions: string[];
  } = useMemo(() => {
    const roleMap: Record<Role, any> = {
      ADMIN: {
        role: 'ADMIN',
        title: 'National Director (Admin)',
        persona: DEFAULT_USERS.ADMIN.name,
        tagline: 'Strategic National Command & Policy Enforcement',
        focus: 'MoDMR National Emergency Operation Centre (EOC)',
        color: 'text-red-700',
        accentBg: 'bg-red-50/60',
        border: 'border-red-200',
        responsibilities: [
          'National inter-agency coordination (Army, FSCD, BDRCS, NGOs)',
          'Strategic grain and emergency fund authorizations',
          'System-wide user privilege & security verification',
          'Comprehensive post-disaster audit and analytics export',
        ],
        keyPermissions: ['manage_users', 'verify_incident', 'allocate_resources', 'manage_shelters'],
      },
      COORDINATOR: {
        role: 'COORDINATOR',
        title: 'Regional Ops Commander (Coordinator)',
        persona: DEFAULT_USERS.COORDINATOR.name,
        tagline: 'Regional Triage & Dynamic Fleet Tasking',
        focus: 'Sylhet & Coastal Divisional Emergency Centers',
        color: 'text-blue-700',
        accentBg: 'bg-blue-50/60',
        border: 'border-blue-200',
        responsibilities: [
          'Multi-factor priority triage of reported flood incidents',
          'Deploying search & rescue boat flotillas and mobile clinics',
          'Matching emergency community requests with nearest NGO inventory',
          'Dispatching volunteer squads for high-urgency operations',
        ],
        keyPermissions: ['verify_incident', 'assign_teams', 'allocate_resources', 'create_task'],
      },
      ORGANIZATION: {
        role: 'ORGANIZATION',
        title: 'Humanitarian Partner (Organization)',
        persona: DEFAULT_USERS.ORGANIZATION.name,
        tagline: 'Zero Over-Allocation Supply Chain Logistics',
        focus: 'BDRCS / BRAC / WFP Strategic Warehouses',
        color: 'text-purple-700',
        accentBg: 'bg-purple-50/60',
        border: 'border-purple-200',
        responsibilities: [
          'Real-time inventory management across central & field depots',
          'Validating relief allocations without risking inventory depletion',
          'Tracking food rations, water jerrycans, and hygiene kits in transit',
          'Publishing available stock to regional emergency coordinators',
        ],
        keyPermissions: ['manage_resources', 'allocate_resources', 'create_emergency_request'],
      },
      SHELTER_MANAGER: {
        role: 'SHELTER_MANAGER',
        title: 'Shelter Commander (Shelter Manager)',
        persona: DEFAULT_USERS.SHELTER_MANAGER.name,
        tagline: 'Safe Haven Logistics & Strict Capacity Control',
        focus: 'Upazila Cyclone Centers & High School Shelters',
        color: 'text-amber-700',
        accentBg: 'bg-amber-50/60',
        border: 'border-amber-200',
        responsibilities: [
          'Admitting flood evacuees with strict capacity guardrails',
          'Ensuring dignified facilities: separate women rooms, solar lights, water',
          'Preventing dangerous overcrowding through real-time occupancy reporting',
          'Requesting targeted replenishment for shelter community kitchens',
        ],
        keyPermissions: ['update_shelter_occupancy', 'admit_evacuees', 'create_task'],
      },
      VOLUNTEER: {
        role: 'VOLUNTEER',
        title: 'Frontline Responder (Volunteer)',
        persona: DEFAULT_USERS.VOLUNTEER.name,
        tagline: 'Swift Rescue, First Aid & Local Distribution',
        focus: 'Haor Riverbanks, Char Settlements & Embankments',
        color: 'text-emerald-700',
        accentBg: 'bg-emerald-50/60',
        border: 'border-emerald-200',
        responsibilities: [
          'Swift-water rescue of stranded families using speedboats and engine trawlers',
          'First aid triage, CPR, and distribution of ORS and water purification tablets',
          'Reporting real-time water levels and embankment breach alerts',
          'Executing field tasks assigned by Regional Emergency Coordinators',
        ],
        keyPermissions: ['create_incident', 'create_emergency_request', 'accept_task'],
      },
    };
    return roleMap[selectedRoleTab];
  }, [selectedRoleTab]);

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 text-slate-900">
      {/* =====================================================================
          1. COMMAND-CENTER HERO SECTION
      ===================================================================== */}
      <section className="relative overflow-hidden pt-12 pb-16 md:pt-16 md:pb-24 border-b border-slate-200 bg-white">
        {/* Subtle Background Grid Pattern */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-20%,rgba(220,38,38,0.08),rgba(255,255,255,0))] pointer-events-none" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-45 pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col items-center text-center max-w-4xl mx-auto space-y-6">
            {/* Live Operational Status Pill */}
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200 shadow-xs">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-600"></span>
              </span>
              <span>LIVE NATIONAL CRISIS COMMAND</span>
              <span className="text-red-400 font-mono">•</span>
              <span className="text-slate-700 font-mono">BANGLADESH LEVEL 3 FLOOD &amp; SURGE OPS</span>
            </div>

            {/* Main Title */}
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-slate-900 leading-tight sm:leading-none">
              Coordinated Relief.{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-600 via-rose-600 to-amber-600">
                Zero Wastage.
              </span>
              <br />
              <span className="text-2xl sm:text-3xl md:text-4xl font-semibold text-slate-700 mt-2 block">
                Bangladesh Disaster Management &amp; Response Grid
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
              Synchronizing affected citizens, frontline rescue volunteers, humanitarian organizations,
              and cyclone shelter commanders into one transparent operating picture. Built with
              strict allocation invariants and multi-factor crisis triage.
            </p>

            {/* Emergency Action CTAs */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2 w-full sm:w-auto">
              <Link
                href="/report-incident"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-bold bg-red-600 hover:bg-red-700 text-white shadow-sm transition-all hover:scale-[1.02]"
              >
                <AlertTriangle className="w-4 h-4 text-white animate-pulse" />
                Report an Emergency Incident
              </Link>

              <Link
                href="/request-relief"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-bold bg-amber-600 hover:bg-amber-700 text-white shadow-sm transition-all hover:scale-[1.02]"
              >
                <HeartHandshake className="w-4 h-4 text-white" />
                Request Immediate Relief
              </Link>

              <Link
                href="/map"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl text-sm font-semibold bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 shadow-2xs transition-all"
              >
                <MapPin className="w-4 h-4 text-red-600" />
                Live Incident Map
              </Link>
            </div>

            {/* Emergency Hotlines Quick Banner */}
            <div className="pt-4 flex flex-wrap items-center justify-center gap-4 text-xs text-slate-500">
              <span className="flex items-center gap-1.5 text-slate-600 font-medium">
                <PhoneCall className="w-3.5 h-3.5 text-red-600" />
                Direct Emergency Calling:
              </span>
              <a href="tel:999" className="font-mono font-bold text-slate-900 hover:text-red-600 underline">
                999 (National Service)
              </a>
              <span>•</span>
              <a href="tel:1090" className="font-mono font-bold text-slate-900 hover:text-red-600 underline">
                1090 (Flood Warning IVR)
              </a>
              <span>•</span>
              <a href="tel:16163" className="font-mono font-bold text-slate-900 hover:text-red-600 underline">
                16163 (Fire Service Control)
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. LIVE KPI SUMMARY CARDS (FROM RELIEFSTORE)
      ===================================================================== */}
      <section className="py-12 bg-slate-100/70 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono uppercase text-red-600 font-semibold tracking-wider">
                <Activity className="w-4 h-4" /> Real-Time Telemetry
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-1">
                National Disaster Status &amp; Supply Stockpile
              </h2>
            </div>
            <p className="text-xs text-slate-600 max-w-md">
              Live figures synchronized from national field reports, warehouse reserves, and shelter registers across Bangladesh.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            {/* 1. Active Incidents */}
            <div className="bg-white border border-red-200 rounded-2xl p-4 shadow-sm hover:border-red-300 transition-all">
              <div className="flex items-center justify-between text-slate-500 mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider">Active Incidents</span>
                <span className="p-1.5 rounded-lg bg-red-50 text-red-600">
                  <AlertTriangle className="w-4 h-4" />
                </span>
              </div>
              <div className="text-3xl font-extrabold text-slate-900 font-mono tracking-tight">
                {stats.activeIncidents}
              </div>
              <div className="mt-2 flex items-center justify-between text-[11px]">
                <span className="text-red-600 font-semibold">
                  {stats.criticalRequestsCount} Critical Requests
                </span>
                <span className="text-slate-500">of {stats.totalIncidents} total</span>
              </div>
            </div>

            {/* 2. Affected People */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm hover:border-slate-300 transition-all">
              <div className="flex items-center justify-between text-slate-500 mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider">Affected People</span>
                <span className="p-1.5 rounded-lg bg-amber-50 text-amber-600">
                  <Users className="w-4 h-4" />
                </span>
              </div>
              <div className="text-3xl font-extrabold text-slate-900 font-mono tracking-tight">
                {formatNumber(stats.totalAffected)}
              </div>
              <div className="mt-2 text-[11px] text-slate-500 truncate">
                <strong className="text-slate-800">{formatNumber(stats.totalDisplaced)}</strong> displaced citizens
              </div>
            </div>

            {/* 3. Shelters in Operation */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm hover:border-slate-300 transition-all">
              <div className="flex items-center justify-between text-slate-500 mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider">Open Shelters</span>
                <span className="p-1.5 rounded-lg bg-blue-50 text-blue-600">
                  <Building2 className="w-4 h-4" />
                </span>
              </div>
              <div className="text-3xl font-extrabold text-slate-900 font-mono tracking-tight">
                {stats.totalShelters}
              </div>
              <div className="mt-2">
                <div className="flex items-center justify-between text-[11px] mb-1">
                  <span className="text-slate-500">Capacity Used</span>
                  <span className="text-blue-700 font-mono font-semibold">{stats.overallOccupancyRate}%</span>
                </div>
                <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-blue-600 h-full rounded-full transition-all"
                    style={{ width: `${Math.min(100, stats.overallOccupancyRate)}%` }}
                  />
                </div>
              </div>
            </div>

            {/* 4. Relief Resources Available */}
            <div className="bg-white border border-emerald-200 rounded-2xl p-4 shadow-sm hover:border-emerald-300 transition-all">
              <div className="flex items-center justify-between text-slate-500 mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider">Available Supplies</span>
                <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">
                  <Box className="w-4 h-4" />
                </span>
              </div>
              <div className="text-3xl font-extrabold text-emerald-700 font-mono tracking-tight">
                {stats.availableResourcesCount}
              </div>
              <div className="mt-2 text-[11px] text-slate-500 truncate">
                <span className="text-slate-800 font-semibold">{stats.totalResourcesCount}</span> inventory records
              </div>
            </div>

            {/* 5. Frontline Volunteers */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm hover:border-slate-300 transition-all">
              <div className="flex items-center justify-between text-slate-500 mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider">Active Volunteers</span>
                <span className="p-1.5 rounded-lg bg-purple-50 text-purple-600">
                  <HeartHandshake className="w-4 h-4" />
                </span>
              </div>
              <div className="text-3xl font-extrabold text-slate-900 font-mono tracking-tight">
                {stats.activeVolunteersCount}
              </div>
              <div className="mt-2 text-[11px] text-slate-500 truncate">
                <span className="text-purple-700 font-semibold">{stats.activeVolunteersCount}</span> on duty in field
              </div>
            </div>

            {/* 6. Response Flotillas & Teams */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm hover:border-slate-300 transition-all">
              <div className="flex items-center justify-between text-slate-500 mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider">Field Teams</span>
                <span className="p-1.5 rounded-lg bg-cyan-50 text-cyan-700">
                  <Radio className="w-4 h-4" />
                </span>
              </div>
              <div className="text-3xl font-extrabold text-slate-900 font-mono tracking-tight">
                {stats.deployedTeamsCount}
              </div>
              <div className="mt-2 text-[11px] text-cyan-700 truncate font-medium">
                Speedboats &amp; Rescue Units
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          3. HIGH-PRIORITY INCIDENTS RADAR & PREVIEW
      ===================================================================== */}
      <section className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono uppercase text-red-600 font-semibold tracking-wider">
              <span className="w-2 h-2 rounded-full bg-red-600 animate-ping"></span>
              Emergency Priority Queue
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-1">
              High-Priority Crisis Incidents
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              Multi-factor scored based on Severity (30%), Urgency (30%), Population Size (25%), and Time Elapsed (15%).
            </p>
          </div>

          <Link
            href="/map"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 hover:text-red-700 transition-colors w-fit"
          >
            Open Interactive Live Map <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Incidents Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {highPriorityIncidents.map((inc) => {
            const Icon = getDisasterIcon(inc.type);
            const badge = getPriorityBadgeColor(inc.priorityScore);

            return (
              <div
                key={inc.id}
                className="bg-white border border-slate-200 hover:border-slate-300 rounded-2xl p-5 transition-all shadow-sm hover:shadow-md flex flex-col justify-between group"
              >
                <div>
                  {/* Top Bar: Disaster Type & Priority Badge */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                      <Icon className="w-3.5 h-3.5 text-red-600" />
                      {inc.type.replace(/_/g, ' ')}
                    </span>

                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-bold font-mono border ${badge.bg} ${badge.text} ${badge.border}`}
                    >
                      Prio {inc.priorityScore} • {badge.label}
                    </span>
                  </div>

                  {/* Incident Title */}
                  <h3 className="text-base font-bold text-slate-900 group-hover:text-red-600 transition-colors line-clamp-1 mb-1.5">
                    {inc.title}
                  </h3>

                  {/* Location Info */}
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-3">
                    <MapPin className="w-3.5 h-3.5 text-red-600 flex-shrink-0" />
                    <span className="truncate">
                      {inc.location.upazila}, {inc.location.district} ({inc.location.division})
                    </span>
                  </div>

                  {/* Incident Description */}
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-4">
                    {inc.description}
                  </p>
                </div>

                {/* Bottom Details & Metrics */}
                <div className="pt-3 border-t border-slate-100 space-y-2.5">
                  <div className="grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="bg-slate-50 p-1.5 rounded-lg border border-slate-200">
                      <div className="text-[10px] text-slate-500 uppercase font-mono">Affected</div>
                      <div className="font-bold text-slate-900 font-mono">
                        {formatNumber(inc.affectedPeopleCount)}
                      </div>
                    </div>
                    <div className="bg-slate-50 p-1.5 rounded-lg border border-slate-200">
                      <div className="text-[10px] text-slate-500 uppercase font-mono">Displaced</div>
                      <div className="font-bold text-amber-700 font-mono">
                        {formatNumber(inc.displacedCount)}
                      </div>
                    </div>
                    <div className="bg-slate-50 p-1.5 rounded-lg border border-slate-200">
                      <div className="text-[10px] text-slate-500 uppercase font-mono">Casualties</div>
                      <div className="font-bold text-red-700 font-mono">
                        {inc.casualtiesCount}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-400" />
                      Reported: {formatIsoDate(inc.reportedAt)}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-100 text-slate-700 border border-slate-200">
                      {inc.status}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* =====================================================================
          4. HOW THE 5 ROLES COORDINATE (INTERACTIVE ROLE SELECTOR)
      ===================================================================== */}
      <section className="py-16 bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase text-red-600 font-semibold tracking-wider mb-2">
              <Users className="w-4 h-4" /> Multi-Actor Command Structure
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              How the 5 Key Roles Coordinate in ReliefGrid
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Experience the platform from any perspective. Switching roles updates permissions,
              inventory access, and validation rules instantly.
            </p>
          </div>

          {/* Interactive Role Tabs */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
            {(['ADMIN', 'COORDINATOR', 'ORGANIZATION', 'SHELTER_MANAGER', 'VOLUNTEER'] as Role[]).map(
              (roleKey) => {
                const isSelected = selectedRoleTab === roleKey;
                const isCurrentActive = mounted && currentRole === roleKey;

                return (
                  <button
                    key={roleKey}
                    onClick={() => setSelectedRoleTab(roleKey)}
                    className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                      isSelected
                        ? 'bg-red-600 text-white shadow-sm scale-105'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200 hover:text-slate-900 border border-slate-200'
                    }`}
                  >
                    <span>{roleKey.replace('_', ' ')}</span>
                    {isCurrentActive && (
                      <span className="px-1.5 py-0.2 rounded text-[9px] font-mono bg-white text-red-700 font-black">
                        LOGGED IN
                      </span>
                    )}
                  </button>
                );
              }
            )}
          </div>

          {/* Role Detail Showcase Card */}
          <div className={`p-6 sm:p-8 rounded-3xl border ${rolesData.border} ${rolesData.accentBg} transition-all max-w-4xl mx-auto shadow-sm`}>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-200">
              <div>
                <span className="text-xs font-mono uppercase tracking-wider text-slate-500">
                  {rolesData.focus}
                </span>
                <h3 className={`text-2xl font-extrabold ${rolesData.color} mt-0.5`}>
                  {rolesData.title}
                </h3>
                <p className="text-sm text-slate-700 mt-1 font-medium">
                  {rolesData.tagline}
                </p>
                <div className="flex items-center gap-2 mt-2 text-xs text-slate-600">
                  <span>Demo Persona:</span>
                  <strong className="text-slate-900">{rolesData.persona}</strong>
                </div>
              </div>

              {/* Action Button: Switch to this Role */}
              <div className="flex flex-col items-start md:items-end gap-2 flex-shrink-0">
                <button
                  onClick={() => switchRole(selectedRoleTab)}
                  className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shadow-sm ${
                    currentRole === selectedRoleTab
                      ? 'bg-emerald-600 text-white cursor-default'
                      : 'bg-slate-900 hover:bg-slate-800 text-white hover:scale-[1.02]'
                  }`}
                >
                  {currentRole === selectedRoleTab ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      Currently Operating As {selectedRoleTab}
                    </>
                  ) : (
                    <>
                      <UserCheck className="w-4 h-4 text-white" />
                      Switch App to {selectedRoleTab} Role
                    </>
                  )}
                </button>
                <span className="text-[11px] text-slate-500">
                  Stores live state across your current session
                </span>
              </div>
            </div>

            {/* Responsibilities & Permissions Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
              {/* Responsibilities */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 mb-3 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  Core Responsibilities in Disaster Response
                </h4>
                <ul className="space-y-2 text-xs text-slate-700">
                  {rolesData.responsibilities.map((resp: string, idx: number) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-400 mt-1.5 flex-shrink-0" />
                      <span>{resp}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Authorized Capabilities in Platform */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 mb-3 flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-blue-600" />
                  Guaranteed Platform Permissions
                </h4>
                <div className="flex flex-wrap gap-2">
                  {rolesData.keyPermissions.map((perm: string) => (
                    <span
                      key={perm}
                      className="px-2.5 py-1 rounded-lg text-xs font-mono font-medium bg-white border border-slate-200 text-slate-800 shadow-2xs"
                    >
                      ✓ {perm.replace(/_/g, ' ')}
                    </span>
                  ))}
                </div>
                <div className="mt-4 p-3 rounded-xl bg-white border border-slate-200 text-[11px] text-slate-600 leading-relaxed">
                  💡 <strong>Invariant Protection:</strong> The client-side store strictly denies
                  unauthorized calls and validates capacity limits and non-depletion bounds before modifying state.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          5. CORE SYSTEM INVARIANTS ASSURANCE SECTION
      ===================================================================== */}
      <section className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase text-emerald-700 font-semibold tracking-wider mb-2">
            <CheckCircle2 className="w-4 h-4" /> Algorithmic Integrity
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Engineered Invariants for Zero Resource Wastage
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            Eliminating phantom stock and fatal overcrowding through mathematical validation guards.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Invariant 1: Zero Over-Allocation */}
          <div className="p-6 rounded-2xl bg-white border border-slate-200 hover:border-slate-300 shadow-sm transition-all flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 mb-4">
                <Box className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">
                Zero Over-Allocation Guarantee
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed mb-4">
                In disaster relief, allocating supplies that do not physically exist in a warehouse leads to starvation and rescue failure. ReliefGrid enforces a strict invariant:
              </p>
              <div className="p-3 rounded-xl bg-slate-50 font-mono text-xs text-emerald-700 border border-slate-200 mb-3 font-semibold">
                availableQuantity = totalQuantity - allocatedQuantity &ge; 0
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Any dispatch attempt exceeding <code className="text-slate-900 font-semibold">availableQuantity</code> is blocked at the store level with an informative exception, preserving truth in the logistics pipeline.
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
              <span>Audited records: <strong className="text-slate-900 font-mono">{stats.totalResourcesCount}</strong></span>
              <span className="text-emerald-700 font-semibold">100% Validated</span>
            </div>
          </div>

          {/* Invariant 2: Shelter Capacity Safeguard */}
          <div className="p-6 rounded-2xl bg-white border border-slate-200 hover:border-slate-300 shadow-sm transition-all flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-700 mb-4">
                <Building2 className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">
                Shelter Capacity &amp; Dignity Protection
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed mb-4">
                Cyclone shelters and school relief camps face deadly stampedes and sanitary collapse when crammed beyond limits. ReliefGrid enforces:
              </p>
              <div className="p-3 rounded-xl bg-slate-50 font-mono text-xs text-blue-700 border border-slate-200 mb-3 font-semibold">
                currentOccupancy &le; capacity &nbsp;|&nbsp; availableSpace &ge; 0
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Admission of evacuees exceeding physical capacity is intercepted, alerting coordinators to redirect displaced families to adjacent open shelters immediately.
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
              <span>Registered centers: <strong className="text-slate-900 font-mono">{stats.totalShelters}</strong></span>
              <span className="text-blue-700 font-semibold">Capacity Protected</span>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          6. LIVE OPERATIONAL ACTIVITY AUDIT STREAM
      ===================================================================== */}
      <section className="py-12 bg-slate-100/70 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider font-mono">
                Live Disaster Ops Audit Feed
              </h3>
            </div>
            <span className="text-xs text-slate-500 font-mono">Real-time Activity Stream</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            {activityLogs.slice(0, 4).map((log) => (
              <div
                key={log.id}
                className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-2xs text-xs text-slate-700 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono mb-1.5">
                    <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                      {log.action.replace(/_/g, ' ')}
                    </span>
                    <span>{formatIsoTime(log.timestamp)} UTC</span>
                  </div>
                  <div className="font-semibold text-slate-900 truncate">{log.userName}</div>
                  <div className="text-[11px] text-slate-600 mt-1 line-clamp-2">
                    {typeof log.details === 'string' ? log.details : JSON.stringify(log.details)}
                  </div>
                </div>
                <div className="text-[10px] font-mono text-red-600 font-semibold mt-2">
                  Role: {log.userRole}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          7. BOTTOM EMERGENCY CALL TO ACTION BANNER
      ===================================================================== */}
      <section className="py-16 bg-gradient-to-b from-white to-red-50/70 border-t border-slate-200 text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="w-14 h-14 rounded-2xl bg-red-50 border border-red-200 flex items-center justify-center text-red-600 mx-auto shadow-sm">
            <LifeBuoy className="w-7 h-7" />
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Every Second Counts During Natural Disasters
          </h2>

          <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto leading-relaxed">
            Whether you are trapped by rising floodwaters in Sunamganj or coordinating supply convoys
            from Dhaka, ReliefGrid provides the transparent pipeline needed to save lives.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link
              href="/report-incident"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-bold bg-red-600 hover:bg-red-700 text-white shadow-sm transition-all hover:scale-[1.02]"
            >
              <AlertTriangle className="w-4 h-4" />
              Report Incident Now
            </Link>

            <Link
              href="/shelters"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold bg-white hover:bg-slate-50 text-slate-900 border border-slate-300 shadow-2xs transition-all"
            >
              <Building2 className="w-4 h-4 text-blue-600" />
              Find Nearest Safe Shelter
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
