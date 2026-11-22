'use client';

import React, { useState, use, useMemo, Suspense } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowLeft,
  MapPin,
  Clock,
  Shield,
  Users,
  Building2,
  Waves,
  Flame,
  Compass,
  CheckCircle2,
  PhoneCall,
  Radio,
  Plus,
  ExternalLink,
  ChevronRight,
} from 'lucide-react';
import { useReliefStore } from '@/store/reliefStore';
import { getPriorityBadgeColor, calculateIncidentPriority } from '@/lib/priority';
import { IncidentStatus, DisasterType } from '@/lib/types';

function formatIsoDate(isoStr?: string): string {
  if (!isoStr) return '';
  return isoStr.slice(0, 10);
}

function formatIsoTime(isoStr?: string): string {
  if (!isoStr) return '';
  return isoStr.slice(11, 16);
}

function IncidentDetailContent({ id }: { id: string }) {
  const {
    incidents,
    teams,
    activityLogs,
    updateIncidentStatus,
    assignTeamToIncident,
    currentRole,
  } = useReliefStore();

  const incident = useMemo(() => {
    return incidents.find((i) => i.id === id);
  }, [incidents, id]);

  const [selectedStatus, setSelectedStatus] = useState<IncidentStatus>(
    incident?.status || 'REPORTED'
  );
  const [selectedTeamId, setSelectedTeamId] = useState<string>('');
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  // Filter activity history for this incident
  const incidentLogs = useMemo(() => {
    return activityLogs.filter(
      (log) =>
        log.entityId === id ||
        (typeof log.details === 'string' && log.details.includes(id))
    );
  }, [activityLogs, id]);

  // Assigned team objects
  const assignedTeamsList = useMemo(() => {
    if (!incident) return [];
    return teams.filter((t) => incident.assignedTeamIds.includes(t.id));
  }, [teams, incident]);

  // Available unassigned teams
  const availableTeams = useMemo(() => {
    if (!incident) return [];
    return teams.filter((t) => !incident.assignedTeamIds.includes(t.id));
  }, [teams, incident]);

  if (!incident) {
    return (
      <div className="max-w-3xl mx-auto py-16 text-center space-y-4">
        <AlertTriangle className="w-12 h-12 text-red-500 mx-auto" />
        <h2 className="text-xl font-bold text-white">Incident Not Found</h2>
        <p className="text-xs text-slate-400">
          The requested disaster record #{id} could not be located in the current database.
        </p>
        <Link
          href="/incidents"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 text-white"
        >
          <ArrowLeft className="w-4 h-4" /> Return to Incidents List
        </Link>
      </div>
    );
  }

  const priorityScore = incident.priorityScore || calculateIncidentPriority(incident);
  const badge = getPriorityBadgeColor(priorityScore);

  const handleStatusSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateIncidentStatus(incident.id, selectedStatus);
    setFeedbackMessage(`✓ Incident status updated to "${selectedStatus}".`);
    setTimeout(() => setFeedbackMessage(null), 3500);
  };

  const handleTeamAssign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTeamId) return;
    assignTeamToIncident(incident.id, selectedTeamId);
    setFeedbackMessage(`✓ Team ${selectedTeamId} deployed and assigned to incident.`);
    setSelectedTeamId('');
    setTimeout(() => setFeedbackMessage(null), 3500);
  };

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

  const Icon = getDisasterIcon(incident.type);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Top Navigation & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Link
          href="/incidents"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Incidents Register
        </Link>

        <div className="flex items-center gap-2">
          <Link
            href={`/request-relief`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-500 text-white"
          >
            <Plus className="w-3.5 h-3.5" /> Request Aid for this Zone
          </Link>
          <Link
            href="/map"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
          >
            <MapPin className="w-3.5 h-3.5 text-red-400" /> View on Map
          </Link>
        </div>
      </div>

      {/* Main Incident Card */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl backdrop-blur-md space-y-6">
        {/* Header Ribbon */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-slate-800 text-red-400 border border-slate-700">
              <Icon className="w-5 h-5" />
            </span>
            <div>
              <span className="text-[10px] font-mono uppercase text-slate-400 font-semibold">
                Incident #{incident.id} • {incident.type.replace(/_/g, ' ')}
              </span>
              <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                {incident.title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`px-3 py-1 rounded-lg text-xs font-bold font-mono border ${badge.bg} ${badge.text} ${badge.border}`}
            >
              Priority Score: {priorityScore} • {badge.label}
            </span>
            <span className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-slate-950 text-slate-200 border border-slate-800">
              Status: {incident.status}
            </span>
          </div>
        </div>

        {/* Feedback Alert */}
        {feedbackMessage && (
          <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/50 text-xs font-mono text-emerald-300 flex items-center justify-between">
            <span>{feedbackMessage}</span>
            <span className="text-[10px] text-emerald-400">Command Grid Synced</span>
          </div>
        )}

        {/* Impact Numbers Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 text-center">
            <div className="text-[10px] uppercase font-mono text-slate-400">Affected People</div>
            <div className="text-2xl font-bold text-white font-mono mt-1">
              {incident.affectedPeopleCount.toLocaleString()}
            </div>
          </div>
          <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 text-center">
            <div className="text-[10px] uppercase font-mono text-slate-400">Displaced</div>
            <div className="text-2xl font-bold text-amber-400 font-mono mt-1">
              {incident.displacedCount.toLocaleString()}
            </div>
          </div>
          <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 text-center">
            <div className="text-[10px] uppercase font-mono text-slate-400">Casualties</div>
            <div className="text-2xl font-bold text-red-400 font-mono mt-1">
              {incident.casualtiesCount}
            </div>
          </div>
          <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 text-center">
            <div className="text-[10px] uppercase font-mono text-slate-400">Injured</div>
            <div className="text-2xl font-bold text-orange-400 font-mono mt-1">
              {incident.injuredCount}
            </div>
          </div>
          <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 text-center">
            <div className="text-[10px] uppercase font-mono text-slate-400">Water Level</div>
            <div className="text-2xl font-bold text-blue-400 font-mono mt-1">
              {incident.waterLevelMeters ? `${incident.waterLevelMeters}m` : 'N/A'}
            </div>
          </div>
        </div>

        {/* Description & Location Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
          {/* Description */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider font-mono text-slate-300">
              Field Situation Report
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/60 p-4 rounded-2xl border border-slate-800/80">
              {incident.description}
            </p>

            {/* Reporter metadata */}
            <div className="p-3 rounded-xl bg-slate-950/40 border border-slate-800 text-xs text-slate-400 flex flex-wrap items-center justify-between gap-3">
              <div>
                Reported By: <strong className="text-white">{incident.reportedBy}</strong>
                {incident.reporterPhone && (
                  <span className="font-mono text-slate-400 ml-2">({incident.reporterPhone})</span>
                )}
              </div>
              <div className="font-mono text-[11px]">
                Reported: {formatIsoDate(incident.reportedAt)} at {formatIsoTime(incident.reportedAt)} UTC
              </div>
            </div>
          </div>

          {/* Location info */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider font-mono text-slate-300 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-red-400" /> Geographic Coordinates
            </h3>
            <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80 space-y-2 text-xs">
              <div>
                <span className="text-slate-400 text-[11px]">Division / District:</span>
                <div className="font-bold text-white">
                  {incident.location.division} &gt; {incident.location.district}
                </div>
              </div>
              <div>
                <span className="text-slate-400 text-[11px]">Upazila / Union:</span>
                <div className="text-white">
                  {incident.location.upazila} {incident.location.union ? `(${incident.location.union})` : ''}
                </div>
              </div>
              <div>
                <span className="text-slate-400 text-[11px]">Detailed Address:</span>
                <div className="text-slate-300">{incident.location.address}</div>
              </div>
              <div className="pt-2 border-t border-slate-800 flex items-center justify-between font-mono text-[11px]">
                <span className="text-slate-400">Lat: {incident.location.latitude}°N</span>
                <span className="text-slate-400">Lng: {incident.location.longitude}°E</span>
              </div>
            </div>
          </div>
        </div>

        {/* Operational Control Section (Status & Team Assignment) */}
        <div className="pt-6 border-t border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Status Update Form */}
          <form onSubmit={handleStatusSubmit} className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-3">
            <h4 className="text-xs font-bold uppercase font-mono text-slate-300 flex items-center gap-1.5">
              <Radio className="w-4 h-4 text-red-400" /> Update Incident Status
            </h4>
            <div className="flex items-center gap-2">
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value as IncidentStatus)}
                className="flex-1 px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none"
              >
                <option value="REPORTED">REPORTED (Initial citizen report)</option>
                <option value="VERIFIED">VERIFIED (Confirmed by coordinator)</option>
                <option value="RESPONDING">RESPONDING (Flotilla deployed)</option>
                <option value="CONTAINED">CONTAINED (Water stabilized)</option>
                <option value="RESOLVED">RESOLVED (Threat passed)</option>
              </select>

              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-500 text-white transition-all flex-shrink-0"
              >
                Apply
              </button>
            </div>
            <p className="text-[10px] text-slate-400">
              Current operational role: <strong className="text-slate-200">{currentRole}</strong>
            </p>
          </form>

          {/* Team Assignment Form */}
          <form onSubmit={handleTeamAssign} className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-3">
            <h4 className="text-xs font-bold uppercase font-mono text-slate-300 flex items-center gap-1.5">
              <Users className="w-4 h-4 text-blue-400" /> Dispatch Response Flotilla
            </h4>
            <div className="flex items-center gap-2">
              <select
                value={selectedTeamId}
                onChange={(e) => setSelectedTeamId(e.target.value)}
                className="flex-1 px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none"
              >
                <option value="">Select Field Response Team...</option>
                {availableTeams.map((team) => (
                  <option key={team.id} value={team.id}>
                    {team.name} ({team.specialization.replace(/_/g, ' ')})
                  </option>
                ))}
              </select>

              <button
                type="submit"
                disabled={!selectedTeamId}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white transition-all disabled:opacity-40 flex-shrink-0"
              >
                Dispatch
              </button>
            </div>
            <p className="text-[10px] text-slate-400">
              {assignedTeamsList.length} response teams actively operating in this sector.
            </p>
          </form>
        </div>

        {/* Assigned Teams Details */}
        {assignedTeamsList.length > 0 && (
          <div className="pt-4 border-t border-slate-800 space-y-3">
            <h4 className="text-xs font-bold uppercase font-mono text-slate-300">
              Deployed Response Units ({assignedTeamsList.length})
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {assignedTeamsList.map((team) => (
                <div
                  key={team.id}
                  className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">{team.name}</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-900 text-cyan-400 border border-slate-800">
                      {team.status}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Leader: <strong className="text-slate-200">{team.teamLeaderName}</strong> ({team.teamLeaderPhone})
                  </div>
                  <div className="text-[10px] font-mono text-slate-500">
                    Specialization: {team.specialization.replace(/_/g, ' ')} • Equipment: {team.vehicleOrBoatAssigned || 'Boats'}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Incident Activity Log History */}
        <div className="pt-4 border-t border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase font-mono text-slate-300">
              Incident Audit Log & Triage Timeline
            </h4>
            <span className="text-[10px] font-mono text-slate-400">
              {incidentLogs.length} events logged
            </span>
          </div>

          <div className="space-y-2">
            {incidentLogs.length === 0 ? (
              <p className="text-xs text-slate-500 italic p-3 bg-slate-950/40 rounded-xl border border-slate-800">
                No subsequent status alterations recorded yet. Initial reporting recorded.
              </p>
            ) : (
              incidentLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800/80 flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-slate-900 text-red-400 border border-slate-800">
                      {log.action.replace(/_/g, ' ')}
                    </span>
                    <span className="font-semibold text-white">{log.userName}</span>
                    <span className="text-slate-400 text-[11px]">
                      {typeof log.details === 'string' ? log.details : JSON.stringify(log.details)}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400">
                    {formatIsoTime(log.timestamp)} UTC
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function IncidentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-slate-400 font-mono text-xs">
          Loading incident #{id} telemetry...
        </div>
      }
    >
      <IncidentDetailContent id={id} />
    </Suspense>
  );
}
