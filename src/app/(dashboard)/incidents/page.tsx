'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  Search,
  Filter,
  Plus,
  MapPin,
  Clock,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  Waves,
  Flame,
  Compass,
  CheckCircle2,
  Users,
} from 'lucide-react';
import { useReliefStore } from '@/store/reliefStore';
import { sortIncidentsByPriority, getPriorityBadgeColor } from '@/lib/priority';
import { DisasterType, SeverityLevel, IncidentStatus, Incident } from '@/lib/types';

function formatIsoDate(isoStr?: string): string {
  if (!isoStr) return '';
  return isoStr.slice(0, 10);
}

function formatIsoTime(isoStr?: string): string {
  if (!isoStr) return '';
  return isoStr.slice(11, 16);
}

const DISASTER_TYPES: { value: string; label: string }[] = [
  { value: 'ALL', label: 'All Disaster Types' },
  { value: 'FLASH_FLOOD', label: 'Flash Flood' },
  { value: 'FLOOD', label: 'Monsoon Flood' },
  { value: 'CYCLONE', label: 'Tropical Cyclone' },
  { value: 'STORM_SURGE', label: 'Storm Surge' },
  { value: 'LANDSLIDE', label: 'Landslide' },
  { value: 'RIVER_EROSION', label: 'River Erosion' },
  { value: 'WATERLOGGING', label: 'Waterlogging' },
  { value: 'FIRE', label: 'Fire' },
];

const SEVERITIES: { value: string; label: string }[] = [
  { value: 'ALL', label: 'All Severities' },
  { value: 'CRITICAL', label: 'Critical' },
  { value: 'HIGH', label: 'High' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'LOW', label: 'Low' },
];

const STATUSES: { value: string; label: string }[] = [
  { value: 'ALL', label: 'All Statuses' },
  { value: 'REPORTED', label: 'Reported' },
  { value: 'VERIFIED', label: 'Verified' },
  { value: 'RESPONDING', label: 'Responding' },
  { value: 'CONTAINED', label: 'Contained' },
  { value: 'RESOLVED', label: 'Resolved' },
];

export default function IncidentsListPage() {
  const { incidents, currentRole } = useReliefStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('ALL');
  const [selectedSeverity, setSelectedSeverity] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [sortBy, setSortBy] = useState<'priority_desc' | 'priority_asc' | 'affected_desc' | 'date_desc'>('priority_desc');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Filter and Sort Incidents
  const filteredIncidents = useMemo(() => {
    let result = [...incidents];

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (inc) =>
          inc.title.toLowerCase().includes(q) ||
          inc.location.district.toLowerCase().includes(q) ||
          inc.location.upazila.toLowerCase().includes(q) ||
          inc.description.toLowerCase().includes(q) ||
          inc.reportedBy.toLowerCase().includes(q)
      );
    }

    // Type filter
    if (selectedType !== 'ALL') {
      result = result.filter((inc) => inc.type === selectedType);
    }

    // Severity filter
    if (selectedSeverity !== 'ALL') {
      result = result.filter((inc) => inc.severity === selectedSeverity);
    }

    // Status filter
    if (selectedStatus !== 'ALL') {
      result = result.filter((inc) => inc.status === selectedStatus);
    }

    // Sorting
    switch (sortBy) {
      case 'priority_desc':
        return sortIncidentsByPriority(result, 'desc');
      case 'priority_asc':
        return sortIncidentsByPriority(result, 'asc');
      case 'affected_desc':
        return result.sort((a, b) => b.affectedPeopleCount - a.affectedPeopleCount);
      case 'date_desc':
        return result.sort(
          (a, b) =>
            new Date(b.reportedAt || b.createdAt).getTime() -
            new Date(a.reportedAt || a.createdAt).getTime()
        );
      default:
        return result;
    }
  }, [incidents, searchQuery, selectedType, selectedSeverity, selectedStatus, sortBy]);

  // Pagination calculation
  const totalItems = filteredIncidents.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const currentIncidents = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredIncidents.slice(start, start + pageSize);
  }, [filteredIncidents, currentPage, pageSize]);

  // Overall counts for summary pills
  const statsSummary = useMemo(() => {
    return {
      total: incidents.length,
      critical: incidents.filter((i) => i.severity === 'CRITICAL').length,
      responding: incidents.filter((i) => i.status === 'RESPONDING').length,
      resolved: incidents.filter((i) => i.status === 'RESOLVED').length,
    };
  }, [incidents]);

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

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
            <span className="text-xs font-mono uppercase font-bold text-red-400 tracking-wider">
              Disaster Response Triage
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Active Incidents Register
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time disaster reports with multi-factor priority scoring and operational dispatch tracking.
          </p>
        </div>

        <Link
          href="/incidents/create"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-950/50 transition-all hover:scale-[1.02] flex-shrink-0"
        >
          <Plus className="w-4 h-4" />
          Report New Incident
        </Link>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800">
          <div className="text-[10px] uppercase font-mono text-slate-400">Total Tracked</div>
          <div className="text-2xl font-bold text-white font-mono mt-0.5">{statsSummary.total}</div>
        </div>
        <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-red-500/30">
          <div className="text-[10px] uppercase font-mono text-red-400 font-semibold">Critical Severity</div>
          <div className="text-2xl font-bold text-red-400 font-mono mt-0.5">{statsSummary.critical}</div>
        </div>
        <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-blue-500/30">
          <div className="text-[10px] uppercase font-mono text-blue-400 font-semibold">Responding Now</div>
          <div className="text-2xl font-bold text-blue-400 font-mono mt-0.5">{statsSummary.responding}</div>
        </div>
        <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-emerald-500/30">
          <div className="text-[10px] uppercase font-mono text-emerald-400 font-semibold">Resolved</div>
          <div className="text-2xl font-bold text-emerald-400 font-mono mt-0.5">{statsSummary.resolved}</div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          {/* Search Input */}
          <div className="md:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by incident title, district, upazila, reporter..."
              className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-red-500"
            />
          </div>

          {/* Type Filter */}
          <div>
            <select
              value={selectedType}
              onChange={(e) => {
                setSelectedType(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-red-500"
            >
              {DISASTER_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          {/* Severity Filter */}
          <div>
            <select
              value={selectedSeverity}
              onChange={(e) => {
                setSelectedSeverity(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-red-500"
            >
              {SEVERITIES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/80 text-xs">
          <div className="flex items-center gap-3">
            {/* Status Filter */}
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400 text-[11px]">Status:</span>
              <select
                value={selectedStatus}
                onChange={(e) => {
                  setSelectedStatus(e.target.value);
                  setCurrentPage(1);
                }}
                className="px-2.5 py-1 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white focus:outline-none"
              >
                {STATUSES.map((st) => (
                  <option key={st.value} value={st.value}>
                    {st.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Sorting */}
            <div className="flex items-center gap-1.5">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-slate-400 text-[11px]">Sort By:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="px-2.5 py-1 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white focus:outline-none font-medium"
              >
                <option value="priority_desc">Priority (Highest First)</option>
                <option value="priority_asc">Priority (Lowest First)</option>
                <option value="affected_desc">Affected People (Most)</option>
                <option value="date_desc">Reporting Date (Newest)</option>
              </select>
            </div>
          </div>

          <div className="text-slate-400 font-mono text-[11px]">
            Showing <strong className="text-white">{filteredIncidents.length}</strong> matching incidents
          </div>
        </div>
      </div>

      {/* Incidents List Cards */}
      <div className="space-y-3">
        {currentIncidents.length === 0 ? (
          <div className="text-center py-12 bg-slate-900/40 rounded-2xl border border-slate-800 p-8 space-y-3">
            <AlertTriangle className="w-8 h-8 text-slate-500 mx-auto" />
            <h3 className="text-sm font-bold text-white">No Matching Disasters Found</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Try adjusting your search criteria, clearing severity filters, or check all disaster types.
            </p>
          </div>
        ) : (
          currentIncidents.map((inc) => {
            const Icon = getDisasterIcon(inc.type);
            const badge = getPriorityBadgeColor(inc.priorityScore);

            return (
              <div
                key={inc.id}
                className="p-4 sm:p-5 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-slate-700 transition-all shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4 group"
              >
                {/* Left info */}
                <div className="space-y-2 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-slate-800 text-slate-200 border border-slate-700">
                      <Icon className="w-3.5 h-3.5 text-red-400" />
                      {inc.type.replace(/_/g, ' ')}
                    </span>

                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-mono font-bold border ${badge.bg} ${badge.text} ${badge.border}`}
                    >
                      Prio {inc.priorityScore} • {badge.label}
                    </span>

                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-950 text-slate-300 border border-slate-800">
                      {inc.status}
                    </span>
                  </div>

                  <div>
                    <Link
                      href={`/incidents/${inc.id}`}
                      className="text-base font-bold text-white group-hover:text-red-400 transition-colors line-clamp-1"
                    >
                      {inc.title}
                    </Link>
                    <p className="text-xs text-slate-300 line-clamp-1 mt-0.5 leading-relaxed">
                      {inc.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-red-400" />
                      {inc.location.upazila}, {inc.location.district}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-amber-400" />
                      <strong className="text-white font-mono">{inc.affectedPeopleCount.toLocaleString()}</strong> Affected
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      Reported: {formatIsoDate(inc.reportedAt)}
                    </span>
                  </div>
                </div>

                {/* Right Action */}
                <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-3 pt-3 md:pt-0 border-t md:border-t-0 border-slate-800 flex-shrink-0">
                  <div className="text-right hidden sm:block">
                    <div className="text-[10px] uppercase font-mono text-slate-400">Assigned Teams</div>
                    <div className="text-xs font-bold text-white font-mono">
                      {inc.assignedTeamIds.length > 0 ? `${inc.assignedTeamIds.length} Flotillas` : 'Unassigned'}
                    </div>
                  </div>

                  <Link
                    href={`/incidents/${inc.id}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 transition-all hover:scale-[1.02]"
                  >
                    <Eye className="w-3.5 h-3.5 text-red-400" />
                    Inspect Details
                  </Link>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-4 border-t border-slate-800 text-xs text-slate-400">
          <div>
            Page <strong className="text-white">{currentPage}</strong> of{' '}
            <strong className="text-white">{totalPages}</strong>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-mono text-white px-2">
              {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
