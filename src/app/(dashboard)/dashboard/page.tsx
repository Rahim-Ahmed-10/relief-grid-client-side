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
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-red-50 rounded-full blur-3xl opacity-70 pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-md text-[11px] font-mono font-bold bg-red-50 text-red-700 border border-red-200">
                {currentRole} CONSOLE
              </span>
              <span className="text-xs text-slate-500 font-mono">
                Operator ID: {currentUser.id}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Welcome, {currentUser.name}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl leading-relaxed">
              {currentUser.badge || 'National Crisis Command Center'} • Real-time coordination and triage
              across 11 priority disaster zones in Bangladesh.
            </p>
          </div>

          {/* Quick Action Badges */}
          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/report-incident"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-700 text-white shadow-sm transition-all hover:scale-[1.02]"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              Report Incident
            </Link>
            <Link
              href="/request-relief"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white shadow-sm transition-all hover:scale-[1.02]"
            >
              <HeartHandshake className="w-3.5 h-3.5" />
              Request Relief
            </Link>
            <Link
              href="/dashboard/map"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 shadow-2xs transition-all"
            >
              <MapPin className="w-3.5 h-3.5 text-red-600" />
              Live Map
            </Link>
          </div>
        </div>

        {/* Live Invariant Feedback Notification Bar */}
        {interactiveFeedback && (
          <div className="mt-4 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-800 animate-fadeIn flex items-center justify-between">
            <span>{interactiveFeedback}</span>
            <span className="text-[10px] text-slate-500">Store Invariant Check</span>
          </div>
        )}
      </div>

      {/* =====================================================================
          2. ROLE-SPECIFIC KPI CARDS
      ===================================================================== */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider font-mono text-slate-600">
            {currentRole} Priority Telemetry
          </h2>
          <span className="text-[11px] font-mono text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full font-semibold">
            Synchronized with Master Seed
          </span>
        </div>

        {/* Dynamic Role-Based KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {currentRole === 'ADMIN' && (
            <>
              <div className="p-4 rounded-2xl bg-white border border-red-200 shadow-sm">
                <div className="text-xs text-slate-500 uppercase font-mono font-semibold">Total Disasters</div>
                <div className="text-3xl font-extrabold text-slate-900 font-mono mt-1">{stats.totalIncidents}</div>
                <div className="text-[11px] text-red-600 mt-2 font-semibold">{stats.activeIncidents} Active in Field</div>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <div className="text-xs text-slate-500 uppercase font-mono font-semibold">Affected Population</div>
                <div className="text-3xl font-extrabold text-slate-900 font-mono mt-1">{formatNumber(stats.totalAffected)}</div>
                <div className="text-[11px] text-amber-700 mt-2 font-medium">{formatNumber(stats.totalDisplaced)} displaced citizens</div>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <div className="text-xs text-slate-500 uppercase font-mono font-semibold">Shelters in Operation</div>
                <div className="text-3xl font-extrabold text-slate-900 font-mono mt-1">{stats.totalShelters}</div>
                <div className="text-[11px] text-blue-700 mt-2 font-medium">{stats.overallOccupancyRate}% Total Capacity Used</div>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-emerald-200 shadow-sm">
                <div className="text-xs text-slate-500 uppercase font-mono font-semibold">Stockpile Archetypes</div>
                <div className="text-3xl font-extrabold text-emerald-700 font-mono mt-1">{stats.availableResourcesCount}</div>
                <div className="text-[11px] text-slate-600 mt-2">Zero Over-Allocation Guard Active</div>
              </div>
            </>
          )}

          {currentRole === 'COORDINATOR' && (
            <>
              <div className="p-4 rounded-2xl bg-white border border-blue-200 shadow-sm">
                <div className="text-xs text-slate-500 uppercase font-mono font-semibold">Incidents in Triage</div>
                <div className="text-3xl font-extrabold text-blue-700 font-mono mt-1">{stats.activeIncidents}</div>
                <div className="text-[11px] text-red-600 mt-2 font-semibold">{stats.criticalRequestsCount} Critical Priority</div>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <div className="text-xs text-slate-500 uppercase font-mono font-semibold">Pending Requests</div>
                <div className="text-3xl font-extrabold text-slate-900 font-mono mt-1">{stats.pendingRequestsCount}</div>
                <div className="text-[11px] text-slate-600 mt-2">Food, Water &amp; Rescue Needs</div>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <div className="text-xs text-slate-500 uppercase font-mono font-semibold">Deployed Flotillas</div>
                <div className="text-3xl font-extrabold text-cyan-700 font-mono mt-1">{stats.deployedTeamsCount}</div>
                <div className="text-[11px] text-slate-600 mt-2">Speedboats &amp; Field Units</div>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <div className="text-xs text-slate-500 uppercase font-mono font-semibold">Volunteers on Duty</div>
                <div className="text-3xl font-extrabold text-purple-700 font-mono mt-1">{stats.activeVolunteersCount}</div>
                <div className="text-[11px] text-slate-600 mt-2">Frontline Response Squads</div>
              </div>
            </>
          )}

          {currentRole === 'ORGANIZATION' && (
            <>
              <div className="p-4 rounded-2xl bg-white border border-purple-200 shadow-sm">
                <div className="text-xs text-slate-500 uppercase font-mono font-semibold">Available Stock Lines</div>
                <div className="text-3xl font-extrabold text-purple-700 font-mono mt-1">{stats.availableResourcesCount}</div>
                <div className="text-[11px] text-slate-600 mt-2">Of {stats.totalResourcesCount} Total Tracked</div>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-emerald-200 shadow-sm">
                <div className="text-xs text-slate-500 uppercase font-mono font-semibold">Over-Allocation Guard</div>
                <div className="text-3xl font-extrabold text-emerald-700 font-mono mt-1">100%</div>
                <div className="text-[11px] text-emerald-700 mt-2 font-semibold">Math Invariants Active</div>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <div className="text-xs text-slate-500 uppercase font-mono font-semibold">Active Allocations</div>
                <div className="text-3xl font-extrabold text-slate-900 font-mono mt-1">{resourceAllocations.length}</div>
                <div className="text-[11px] text-slate-600 mt-2">Dispatches in Field Transit</div>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-red-200 shadow-sm">
                <div className="text-xs text-slate-500 uppercase font-mono font-semibold">Exhausted Stockpiles</div>
                <div className="text-3xl font-extrabold text-red-700 font-mono mt-1">{stats.exhaustedResourcesCount}</div>
                <div className="text-[11px] text-red-600 mt-2 font-semibold">Flagged for Replenishment</div>
              </div>
            </>
          )}

          {currentRole === 'SHELTER_MANAGER' && (
            <>
              <div className="p-4 rounded-2xl bg-white border border-amber-200 shadow-sm">
                <div className="text-xs text-slate-500 uppercase font-mono font-semibold">Shelter Occupancy Rate</div>
                <div className="text-3xl font-extrabold text-amber-700 font-mono mt-1">{stats.overallOccupancyRate}%</div>
                <div className="text-[11px] text-slate-600 mt-2">Capacity strictly protected</div>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <div className="text-xs text-slate-500 uppercase font-mono font-semibold">Evacuees Sheltered</div>
                <div className="text-3xl font-extrabold text-slate-900 font-mono mt-1">{formatNumber(stats.totalShelterOccupancy)}</div>
                <div className="text-[11px] text-slate-600 mt-2">Provided safe shelter &amp; food</div>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <div className="text-xs text-slate-500 uppercase font-mono font-semibold">Available Space Left</div>
                <div className="text-3xl font-extrabold text-emerald-700 font-mono mt-1">
                  {formatNumber(stats.totalShelterCapacity - stats.totalShelterOccupancy)}
                </div>
                <div className="text-[11px] text-slate-600 mt-2">Beds &amp; floor capacity remaining</div>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <div className="text-xs text-slate-500 uppercase font-mono font-semibold">High-Load Shelters</div>
                <div className="text-3xl font-extrabold text-red-700 font-mono mt-1">
                  {shelters.filter((s) => s.status === 'NEAR_CAPACITY' || s.status === 'FULL').length}
                </div>
                <div className="text-[11px] text-red-600 mt-2 font-semibold">Near / at capacity threshold</div>
              </div>
            </>
          )}

          {currentRole === 'VOLUNTEER' && (
            <>
              <div className="p-4 rounded-2xl bg-white border border-emerald-200 shadow-sm">
                <div className="text-xs text-slate-500 uppercase font-mono font-semibold">Field Task Queue</div>
                <div className="text-3xl font-extrabold text-emerald-700 font-mono mt-1">
                  {tasks.filter((t) => t.status !== 'COMPLETED').length}
                </div>
                <div className="text-[11px] text-emerald-700 mt-2 font-semibold">Assigned action items</div>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <div className="text-xs text-slate-500 uppercase font-mono font-semibold">Deployment Status</div>
                <div className="text-3xl font-extrabold text-slate-900 font-mono mt-1">ON DUTY</div>
                <div className="text-[11px] text-purple-700 mt-2 font-semibold">Rapid Rescue Swimmer Level 2</div>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <div className="text-xs text-slate-500 uppercase font-mono font-semibold">Active Incidents</div>
                <div className="text-3xl font-extrabold text-blue-700 font-mono mt-1">{stats.activeIncidents}</div>
                <div className="text-[11px] text-slate-600 mt-2">Requiring volunteer support</div>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <div className="text-xs text-slate-500 uppercase font-mono font-semibold">Rescue Flotillas</div>
                <div className="text-3xl font-extrabold text-cyan-700 font-mono mt-1">{stats.deployedTeamsCount}</div>
                <div className="text-[11px] text-slate-600 mt-2">Speedboats in local waterways</div>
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
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-600 animate-ping" />
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider font-mono">
                Priority-Sorted Incidents
              </h3>
            </div>
            <Link href="/dashboard/map" className="text-xs font-semibold text-red-600 hover:text-red-700 flex items-center gap-1">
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
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-200 hover:border-slate-300 transition-all flex flex-col justify-between group"
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="p-1.5 rounded-lg bg-white border border-slate-200 text-red-600 flex-shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-bold text-slate-900 text-xs truncate group-hover:text-red-600 transition-colors">
                          {inc.title}
                        </h4>
                        <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3 text-red-600" />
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

                  <div className="grid grid-cols-3 gap-2 py-2 my-1 text-center text-[11px] bg-white rounded-xl border border-slate-200">
                    <div>
                      <span className="text-slate-500 text-[10px]">Affected:</span>{' '}
                      <strong className="text-slate-900 font-mono">{formatNumber(inc.affectedPeopleCount)}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 text-[10px]">Displaced:</span>{' '}
                      <strong className="text-amber-700 font-mono">{formatNumber(inc.displacedCount)}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 text-[10px]">Status:</span>{' '}
                      <span className="text-slate-800 font-semibold">{inc.status}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1">
                    <span>Reported: {formatIsoDate(inc.reportedAt)}</span>
                    <span className="text-slate-700 font-mono">
                      {inc.assignedTeamIds.length} Teams Assigned
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Urgent Emergency Requests (Priority Sorted) */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider font-mono">
                Priority Emergency Requests
              </h3>
            </div>
            <Link href="/request-relief" className="text-xs font-semibold text-amber-700 hover:text-amber-800 flex items-center gap-1">
              All Requests <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {sortedRequests.map((req) => {
              const badge = getPriorityBadgeColor(req.priorityScore);

              return (
                <div
                  key={req.id}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-200 hover:border-slate-300 transition-all flex flex-col justify-between group"
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-50 text-amber-800 border border-amber-200">
                          {req.category.replace(/_/g, ' ')}
                        </span>
                        <span className="text-xs font-bold text-slate-900">{req.requesterName}</span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-red-600" />
                        <span>{req.location.upazila}, {req.location.district}</span>
                      </div>
                    </div>

                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border flex-shrink-0 ${badge.bg} ${badge.text} ${badge.border}`}
                    >
                      Prio {req.priorityScore}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-600 leading-snug line-clamp-2 my-1">
                    {req.details}
                  </p>

                  <div className="flex items-center justify-between text-[11px] pt-2 border-t border-slate-200">
                    <div className="text-slate-600">
                      Impact:{' '}
                      <strong className="text-slate-900 font-mono">{req.affectedPeopleCount} people</strong>{' '}
                      ({req.infantsCount || 0} infants, {req.elderlyCount || 0} elderly)
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-white text-slate-700 border border-slate-200">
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
      <div id="shelters" className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono uppercase text-blue-700 font-semibold tracking-wider">
              <Building2 className="w-4 h-4" /> Capacity &amp; Safety Safeguards
            </div>
            <h3 className="text-xl font-bold text-slate-900 tracking-tight mt-1">
              Cyclone &amp; Flood Shelter Occupancy Snapshot
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Live capacity monitoring. Invariant guard: Occupancy cannot exceed maximum shelter capacity.
            </p>
          </div>

          <Link
            href="/dashboard/shelters"
            className="text-xs font-semibold text-blue-700 hover:text-blue-800 flex items-center gap-1 w-fit"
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
                className="p-4 rounded-2xl bg-slate-50 border border-slate-200 hover:border-slate-300 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-mono font-semibold text-slate-500 uppercase">
                      {s.district} • {s.upazila}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                        isFull
                          ? 'bg-red-50 text-red-700 border border-red-200'
                          : isHigh
                          ? 'bg-amber-50 text-amber-800 border border-amber-200'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      }`}
                    >
                      {s.status} ({occupancyRatio}%)
                    </span>
                  </div>

                  <h4 className="font-bold text-slate-900 text-xs truncate mb-2">{s.name}</h4>

                  {/* Progress Bar */}
                  <div className="space-y-1 mb-3">
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-slate-600">Occupancy:</span>
                      <span className="text-slate-900 font-bold">
                        {s.currentOccupancy} / {s.capacity}
                      </span>
                    </div>
                    <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          isFull ? 'bg-red-600' : isHigh ? 'bg-amber-500' : 'bg-emerald-600'
                        }`}
                        style={{ width: `${Math.min(100, occupancyRatio)}%` }}
                      />
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-600 flex items-center justify-between">
                    <span>Available Spaces:</span>
                    <strong className="text-emerald-700 font-mono">{s.availableSpace} left</strong>
                  </div>
                </div>

                {/* Quick Admission/Discharge Simulation Buttons */}
                <div className="pt-3 mt-3 border-t border-slate-200 flex items-center gap-2">
                  <button
                    onClick={() => handleQuickAdmit(s.id, s.name)}
                    className="flex-1 py-1 px-2 rounded-lg text-[10px] font-semibold bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 transition-colors"
                  >
                    + Admit 50
                  </button>
                  <button
                    onClick={() => handleQuickDischarge(s.id, s.name)}
                    className="flex-1 py-1 px-2 rounded-lg text-[10px] font-semibold bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 transition-colors"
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
      <div id="audit" className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <Radio className="w-4 h-4 text-emerald-600 animate-pulse" />
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider font-mono">
              Live Operations Audit Trail &amp; Invariant Logs
            </h3>
          </div>
          <span className="text-xs text-slate-500 font-mono">
            {activityLogs.length} Total Operations Recorded
          </span>
        </div>

        <div className="divide-y divide-slate-200">
          {activityLogs.slice(0, 6).map((log) => (
            <div key={log.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div className="flex items-start sm:items-center gap-3 min-w-0">
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-100 text-slate-700 border border-slate-200 flex-shrink-0">
                  {log.action.replace(/_/g, ' ')}
                </span>
                <div className="min-w-0">
                  <div className="font-semibold text-slate-900">
                    {log.userName} <span className="text-slate-500 font-normal">({log.userRole})</span>
                  </div>
                  <p className="text-[11px] text-slate-600 truncate">
                    {typeof log.details === 'string' ? log.details : JSON.stringify(log.details)}
                  </p>
                </div>
              </div>

              <div className="text-[10px] font-mono text-slate-500 flex-shrink-0">
                {formatIsoTime(log.timestamp)} UTC
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
