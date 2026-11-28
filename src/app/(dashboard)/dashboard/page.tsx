'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  HeartHandshake,
  Building2,
  Box,
  Users,
  MapPin,
  Clock,
  Radio,
  ArrowRight,
  Shield,
  Waves,
  Flame,
  CheckCircle2,
  PhoneCall,
  Sparkles,
  ExternalLink,
  Plus,
  RefreshCw,
  Compass,
  FileText,
  UserCheck,
  LifeBuoy,
} from 'lucide-react';
import { useReliefStore } from '@/store/reliefStore';
import {
  sortIncidentsByPriority,
  sortEmergencyRequestsByPriority,
  getPriorityBadgeColor,
} from '@/lib/priority';
import { Role, DisasterType } from '@/lib/types';
import { formatNumber } from '@/lib/format';

function formatIsoDate(isoStr?: string): string {
  if (!isoStr) return '';
  return isoStr.slice(0, 10);
}

function formatIsoTime(isoStr?: string): string {
  if (!isoStr) return '';
  return isoStr.slice(11, 16);
}

export default function DashboardOverviewPage() {
  const {
    currentRole,
    currentUser,
    stats,
    incidents,
    emergencyRequests,
    shelters,
    resources,
    resourceAllocations,
    tasks,
    activityLogs,
    allocateResource,
    admitEvacuees,
    dischargeEvacuees,
    hasPermission,
  } = useReliefStore();

  const [interactiveFeedback, setInteractiveFeedback] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Top 5 priority-sorted incidents
  const sortedIncidents = useMemo(() => {
    return sortIncidentsByPriority(incidents, 'desc').slice(0, 5);
  }, [incidents]);

  // Top 5 priority-sorted emergency requests
  const sortedRequests = useMemo(() => {
    return sortEmergencyRequestsByPriority(emergencyRequests, 'desc').slice(0, 5);
  }, [emergencyRequests]);

  // Top shelters for occupancy snapshot
  const topShelters = useMemo(() => {
    return shelters.slice(0, 6);
  }, [shelters]);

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

  // Quick Action: Interactive Shelter Admission Test
  const handleQuickAdmit = (shelterId: string, shelterName: string) => {
    const res = admitEvacuees(shelterId, 50, 'Rapid evacuation from rising floodwaters');
    if (res.success) {
      setInteractiveFeedback(`✓ Admitted 50 evacuees to ${shelterName}. Occupancy updated!`);
    } else {
      setInteractiveFeedback(`⚠️ Blocked by Invariant: ${res.error}`);
    }
    setTimeout(() => setInteractiveFeedback(null), 4000);
  };

  // Quick Action: Interactive Shelter Discharge Test
  const handleQuickDischarge = (shelterId: string, shelterName: string) => {
    const res = dischargeEvacuees(shelterId, 25, 'Safe return to subsided area');
    if (res.success) {
      setInteractiveFeedback(`✓ Discharged 25 evacuees from ${shelterName}. Space freed.`);
    } else {
      setInteractiveFeedback(`⚠️ ${res.error}`);
    }
    setTimeout(() => setInteractiveFeedback(null), 4000);
  };

  // Quick Action: Interactive Stock Allocation Test
  const handleQuickAllocate = (resourceId: string, resourceName: string) => {
    const res = allocateResource({
      resourceId,
      quantity: 50,
      allocatedTo: 'Emergency Field Convoy (Sylhet Hub)',
      notes: 'Direct field triage dispatch from dashboard',
    });
    if (res.success) {
      setInteractiveFeedback(`✓ Successfully allocated 50 units of "${resourceName}". Stock deducted!`);
    } else {
      setInteractiveFeedback(`⚠️ Allocation Failed: ${res.error}`);
    }
    setTimeout(() => setInteractiveFeedback(null), 4500);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* =====================================================================
          1. HEADER BANNER & GREETING
      ===================================================================== */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl backdrop-blur-md relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-red-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-md text-[11px] font-mono font-bold bg-red-950 text-red-400 border border-red-800/80">
                {currentRole} CONSOLE
              </span>
              <span className="text-xs text-slate-400 font-mono">
                Operator ID: {currentUser.id}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Welcome, {currentUser.name}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl leading-relaxed">
              {currentUser.badge || 'National Crisis Command Center'} • Real-time coordination and triage
              across 11 priority disaster zones in Bangladesh.
            </p>
          </div>

          {/* Quick Action Badges */}
          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/report-incident"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-500 text-white shadow-md shadow-red-950/40 transition-all hover:scale-[1.02]"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              Report Incident
            </Link>
            <Link
              href="/request-relief"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-500 text-white shadow-md shadow-amber-950/40 transition-all hover:scale-[1.02]"
            >
              <HeartHandshake className="w-3.5 h-3.5" />
              Request Relief
            </Link>
            <Link
              href="/map"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all"
            >
              <MapPin className="w-3.5 h-3.5 text-red-400" />
              Live Map
            </Link>
          </div>
        </div>

        {/* Live Invariant Feedback Notification Bar */}
        {interactiveFeedback && (
          <div className="mt-4 p-3 rounded-xl bg-slate-950 border border-slate-700 text-xs font-mono text-slate-200 animate-fadeIn flex items-center justify-between">
            <span>{interactiveFeedback}</span>
            <span className="text-[10px] text-slate-400">Store Invariant Check</span>
          </div>
        )}
      </div>

      {/* =====================================================================
          2. ROLE-SPECIFIC KPI CARDS
      ===================================================================== */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider font-mono text-slate-400">
            {currentRole} Priority Telemetry
          </h2>
          <span className="text-[11px] font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-800/50 px-2.5 py-0.5 rounded-full">
            Synchronized with Master Seed
          </span>
        </div>

        {/* Dynamic Role-Based KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {currentRole === 'ADMIN' && (
            <>
              <div className="p-4 rounded-2xl bg-slate-900/90 border border-red-500/30">
                <div className="text-xs text-slate-400 uppercase font-mono font-semibold">Total Disasters</div>
                <div className="text-3xl font-extrabold text-white font-mono mt-1">{stats.totalIncidents}</div>
                <div className="text-[11px] text-red-400 mt-2 font-medium">{stats.activeIncidents} Active in Field</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800">
                <div className="text-xs text-slate-400 uppercase font-mono font-semibold">Affected Population</div>
                <div className="text-3xl font-extrabold text-white font-mono mt-1">{formatNumber(stats.totalAffected)}</div>
                <div className="text-[11px] text-amber-400 mt-2">{formatNumber(stats.totalDisplaced)} displaced citizens</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800">
                <div className="text-xs text-slate-400 uppercase font-mono font-semibold">Shelters in Operation</div>
                <div className="text-3xl font-extrabold text-white font-mono mt-1">{stats.totalShelters}</div>
                <div className="text-[11px] text-blue-400 mt-2">{stats.overallOccupancyRate}% Total Capacity Used</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900/90 border border-emerald-500/30">
                <div className="text-xs text-slate-400 uppercase font-mono font-semibold">Stockpile Archetypes</div>
                <div className="text-3xl font-extrabold text-emerald-400 font-mono mt-1">{stats.availableResourcesCount}</div>
                <div className="text-[11px] text-slate-400 mt-2">Zero Over-Allocation Guard Active</div>
              </div>
            </>
          )}

          {currentRole === 'COORDINATOR' && (
            <>
              <div className="p-4 rounded-2xl bg-slate-900/90 border border-blue-500/30">
                <div className="text-xs text-slate-400 uppercase font-mono font-semibold">Incidents in Triage</div>
                <div className="text-3xl font-extrabold text-blue-400 font-mono mt-1">{stats.activeIncidents}</div>
                <div className="text-[11px] text-red-400 mt-2 font-medium">{stats.criticalRequestsCount} Critical Priority</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800">
                <div className="text-xs text-slate-400 uppercase font-mono font-semibold">Pending Requests</div>
                <div className="text-3xl font-extrabold text-white font-mono mt-1">{stats.pendingRequestsCount}</div>
                <div className="text-[11px] text-slate-400 mt-2">Food, Water & Rescue Needs</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800">
                <div className="text-xs text-slate-400 uppercase font-mono font-semibold">Deployed Flotillas</div>
                <div className="text-3xl font-extrabold text-cyan-400 font-mono mt-1">{stats.deployedTeamsCount}</div>
                <div className="text-[11px] text-slate-400 mt-2">Speedboats & Field Units</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800">
                <div className="text-xs text-slate-400 uppercase font-mono font-semibold">Volunteers on Duty</div>
                <div className="text-3xl font-extrabold text-purple-400 font-mono mt-1">{stats.activeVolunteersCount}</div>
                <div className="text-[11px] text-slate-400 mt-2">Frontline Response Squads</div>
              </div>
            </>
          )}

          {currentRole === 'ORGANIZATION' && (
            <>
              <div className="p-4 rounded-2xl bg-slate-900/90 border border-purple-500/30">
                <div className="text-xs text-slate-400 uppercase font-mono font-semibold">Available Stock Lines</div>
                <div className="text-3xl font-extrabold text-purple-400 font-mono mt-1">{stats.availableResourcesCount}</div>
                <div className="text-[11px] text-slate-400 mt-2">Of {stats.totalResourcesCount} Total Tracked</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900/90 border border-emerald-500/30">
                <div className="text-xs text-slate-400 uppercase font-mono font-semibold">Over-Allocation Guard</div>
                <div className="text-3xl font-extrabold text-emerald-400 font-mono mt-1">100%</div>
                <div className="text-[11px] text-emerald-400 mt-2 font-medium">Math Invariants Active</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800">
                <div className="text-xs text-slate-400 uppercase font-mono font-semibold">Active Allocations</div>
                <div className="text-3xl font-extrabold text-white font-mono mt-1">{resourceAllocations.length}</div>
                <div className="text-[11px] text-slate-400 mt-2">Dispatches in Field Transit</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900/90 border border-red-500/30">
                <div className="text-xs text-slate-400 uppercase font-mono font-semibold">Exhausted Stockpiles</div>
                <div className="text-3xl font-extrabold text-red-400 font-mono mt-1">{stats.exhaustedResourcesCount}</div>
                <div className="text-[11px] text-red-400 mt-2 font-medium">Flagged for Replenishment</div>
              </div>
            </>
          )}

          {currentRole === 'SHELTER_MANAGER' && (
            <>
              <div className="p-4 rounded-2xl bg-slate-900/90 border border-amber-500/30">
                <div className="text-xs text-slate-400 uppercase font-mono font-semibold">Shelter Occupancy Rate</div>
                <div className="text-3xl font-extrabold text-amber-400 font-mono mt-1">{stats.overallOccupancyRate}%</div>
                <div className="text-[11px] text-slate-400 mt-2">Capacity strictly protected</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800">
                <div className="text-xs text-slate-400 uppercase font-mono font-semibold">Evacuees Sheltered</div>
                <div className="text-3xl font-extrabold text-white font-mono mt-1">{formatNumber(stats.totalShelterOccupancy)}</div>
                <div className="text-[11px] text-slate-400 mt-2">Provided safe shelter & food</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800">
                <div className="text-xs text-slate-400 uppercase font-mono font-semibold">Available Space Left</div>
                <div className="text-3xl font-extrabold text-emerald-400 font-mono mt-1">
                  {formatNumber(stats.totalShelterCapacity - stats.totalShelterOccupancy)}
                </div>
                <div className="text-[11px] text-slate-400 mt-2">Beds & floor capacity remaining</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800">
                <div className="text-xs text-slate-400 uppercase font-mono font-semibold">High-Load Shelters</div>
                <div className="text-3xl font-extrabold text-red-400 font-mono mt-1">
                  {shelters.filter((s) => s.status === 'NEAR_CAPACITY' || s.status === 'FULL').length}
                </div>
                <div className="text-[11px] text-red-400 mt-2 font-medium">Near / at capacity threshold</div>
              </div>
            </>
          )}

          {currentRole === 'VOLUNTEER' && (
            <>
              <div className="p-4 rounded-2xl bg-slate-900/90 border border-emerald-500/30">
                <div className="text-xs text-slate-400 uppercase font-mono font-semibold">Field Task Queue</div>
                <div className="text-3xl font-extrabold text-emerald-400 font-mono mt-1">
                  {tasks.filter((t) => t.status !== 'COMPLETED').length}
                </div>
                <div className="text-[11px] text-emerald-400 mt-2 font-medium">Assigned action items</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800">
                <div className="text-xs text-slate-400 uppercase font-mono font-semibold">Deployment Status</div>
                <div className="text-3xl font-extrabold text-white font-mono mt-1">ON DUTY</div>
                <div className="text-[11px] text-purple-400 mt-2 font-medium">Rapid Rescue Swimmer Level 2</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800">
                <div className="text-xs text-slate-400 uppercase font-mono font-semibold">Active Incidents</div>
                <div className="text-3xl font-extrabold text-blue-400 font-mono mt-1">{stats.activeIncidents}</div>
                <div className="text-[11px] text-slate-400 mt-2">Requiring volunteer support</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800">
                <div className="text-xs text-slate-400 uppercase font-mono font-semibold">Rescue Flotillas</div>
                <div className="text-3xl font-extrabold text-cyan-400 font-mono mt-1">{stats.deployedTeamsCount}</div>
                <div className="text-[11px] text-slate-400 mt-2">Speedboats in local waterways</div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* =====================================================================
          3. TWO-COLUMN GRID: PRIORITY INCIDENTS & EMERGENCY REQUESTS
      ===================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Urgent Incidents (Priority Sorted) */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                Priority-Sorted Incidents
              </h3>
            </div>
            <Link href="/map" className="text-xs font-semibold text-red-400 hover:text-red-300 flex items-center gap-1">
              View on Map <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {sortedIncidents.map((inc) => {
              const Icon = getDisasterIcon(inc.type);
              const badge = getPriorityBadgeColor(inc.priorityScore);

              return (
                <div
                  key={inc.id}
                  className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800/90 hover:border-slate-700 transition-all flex flex-col justify-between group"
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-red-400 flex-shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-bold text-white text-xs truncate group-hover:text-red-400 transition-colors">
                          {inc.title}
                        </h4>
                        <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3 text-red-400" />
                          <span>{inc.location.upazila}, {inc.location.district}</span>
                        </div>
                      </div>
                    </div>

                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border flex-shrink-0 ${badge.bg} ${badge.text} ${badge.border}`}
                    >
                      Prio {inc.priorityScore}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 py-2 my-1 text-center text-[11px] bg-slate-900/50 rounded-xl border border-slate-800/60">
                    <div>
                      <span className="text-slate-400 text-[10px]">Affected:</span>{' '}
                      <strong className="text-white font-mono">{formatNumber(inc.affectedPeopleCount)}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 text-[10px]">Displaced:</span>{' '}
                      <strong className="text-amber-400 font-mono">{formatNumber(inc.displacedCount)}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 text-[10px]">Status:</span>{' '}
                      <span className="text-slate-300 font-semibold">{inc.status}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                    <span>Reported: {formatIsoDate(inc.reportedAt)}</span>
                    <span className="text-slate-300 font-mono">
                      {inc.assignedTeamIds.length} Teams Assigned
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Urgent Emergency Requests (Priority Sorted) */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                Priority Emergency Requests
              </h3>
            </div>
            <Link href="/request-relief" className="text-xs font-semibold text-amber-400 hover:text-amber-300 flex items-center gap-1">
              All Requests <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {sortedRequests.map((req) => {
              const badge = getPriorityBadgeColor(req.priorityScore);

              return (
                <div
                  key={req.id}
                  className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800/90 hover:border-slate-700 transition-all flex flex-col justify-between group"
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-800 text-amber-300 border border-slate-700">
                          {req.category.replace(/_/g, ' ')}
                        </span>
                        <span className="text-xs font-bold text-white">{req.requesterName}</span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-red-400" />
                        <span>{req.location.upazila}, {req.location.district}</span>
                      </div>
                    </div>

                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border flex-shrink-0 ${badge.bg} ${badge.text} ${badge.border}`}
                    >
                      Prio {req.priorityScore}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-300 leading-snug line-clamp-2 my-1">
                    {req.details}
                  </p>

                  <div className="flex items-center justify-between text-[11px] pt-2 border-t border-slate-800/80">
                    <div className="text-slate-400">
                      Impact:{' '}
                      <strong className="text-white font-mono">{req.affectedPeopleCount} people</strong>{' '}
                      ({req.infantsCount || 0} infants, {req.elderlyCount || 0} elderly)
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-900 text-slate-300 border border-slate-800">
                      {req.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* =====================================================================
          4. SHELTER OCCUPANCY SNAPSHOT & CAPACITY PROTECTION
      ===================================================================== */}
      <div id="shelters" className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono uppercase text-blue-400 font-semibold tracking-wider">
              <Building2 className="w-4 h-4" /> Capacity & Safety Safeguards
            </div>
            <h3 className="text-xl font-bold text-white tracking-tight mt-1">
              Cyclone & Flood Shelter Occupancy Snapshot
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Live capacity monitoring. Invariant guard: Occupancy cannot exceed maximum shelter capacity.
            </p>
          </div>

          <Link
            href="/shelters"
            className="text-xs font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-1 w-fit"
          >
            Full Shelters Directory ({shelters.length}) <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Shelters Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {topShelters.map((s) => {
            const occupancyRatio = Math.round((s.currentOccupancy / s.capacity) * 100);
            const isHigh = occupancyRatio >= 85;
            const isFull = s.currentOccupancy >= s.capacity;

            return (
              <div
                key={s.id}
                className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-mono font-semibold text-slate-400 uppercase">
                      {s.district} • {s.upazila}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                        isFull
                          ? 'bg-red-950 text-red-400 border border-red-800'
                          : isHigh
                          ? 'bg-amber-950 text-amber-400 border border-amber-800'
                          : 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                      }`}
                    >
                      {s.status} ({occupancyRatio}%)
                    </span>
                  </div>

                  <h4 className="font-bold text-white text-xs truncate mb-2">{s.name}</h4>

                  {/* Progress Bar */}
                  <div className="space-y-1 mb-3">
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-slate-400">Occupancy:</span>
                      <span className="text-white font-bold">
                        {s.currentOccupancy} / {s.capacity}
                      </span>
                    </div>
                    <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-800">
                      <div
                        className={`h-full rounded-full transition-all ${
                          isFull ? 'bg-red-500' : isHigh ? 'bg-amber-500' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${Math.min(100, occupancyRatio)}%` }}
                      />
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-400 flex items-center justify-between">
                    <span>Available Spaces:</span>
                    <strong className="text-emerald-400 font-mono">{s.availableSpace} left</strong>
                  </div>
                </div>

                {/* Quick Admission/Discharge Simulation Buttons */}
                <div className="pt-3 mt-3 border-t border-slate-800/80 flex items-center gap-2">
                  <button
                    onClick={() => handleQuickAdmit(s.id, s.name)}
                    className="flex-1 py-1 px-2 rounded-lg text-[10px] font-semibold bg-blue-600/30 hover:bg-blue-600/50 text-blue-200 border border-blue-500/40 transition-colors"
                  >
                    + Admit 50
                  </button>
                  <button
                    onClick={() => handleQuickDischarge(s.id, s.name)}
                    className="flex-1 py-1 px-2 rounded-lg text-[10px] font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                  >
                    - Discharge 25
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* =====================================================================
          5. RECENT ACTIVITY AUDIT FEED
      ===================================================================== */}
      <div id="audit" className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
              Live Operations Audit Trail & Invariant Logs
            </h3>
          </div>
          <span className="text-xs text-slate-400 font-mono">
            {activityLogs.length} Total Operations Recorded
          </span>
        </div>

        <div className="divide-y divide-slate-800/80">
          {activityLogs.slice(0, 6).map((log) => (
            <div key={log.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div className="flex items-start sm:items-center gap-3 min-w-0">
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-950 text-slate-300 border border-slate-800 flex-shrink-0">
                  {log.action.replace(/_/g, ' ')}
                </span>
                <div className="min-w-0">
                  <div className="font-semibold text-white">
                    {log.userName} <span className="text-slate-400 font-normal">({log.userRole})</span>
                  </div>
                  <p className="text-[11px] text-slate-400 truncate">
                    {typeof log.details === 'string' ? log.details : JSON.stringify(log.details)}
                  </p>
                </div>
              </div>

              <div className="text-[10px] font-mono text-slate-400 flex-shrink-0">
                {formatIsoTime(log.timestamp)} UTC
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
