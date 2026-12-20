'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Users,
  Search,
  Filter,
  Plus,
  Radio,
  MapPin,
  Waves,
  PhoneCall,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Shield,
  Truck,
  Sparkles,
  X,
  Compass,
} from 'lucide-react';
import { useReliefStore } from '@/store/reliefStore';
import { Team, TeamSpecialization, TeamStatus } from '@/lib/types';

const SPECIALIZATIONS: { value: string; label: string }[] = [
  { value: 'ALL', label: 'All Specializations' },
  { value: 'SEARCH_AND_RESCUE', label: 'Search & Water Rescue' },
  { value: 'MEDICAL_FIRST_AID', label: 'Medical & Mobile Clinics' },
  { value: 'FOOD_DISTRIBUTION', label: 'Food & Rations Logistics' },
  { value: 'WATER_SANITATION', label: 'WASH & Desalination' },
  { value: 'LOGISTICS', label: 'Heavy Transport & Logistics' },
  { value: 'SHELTER_SUPPORT', label: 'Shelter Management Support' },
  { value: 'BOAT_OPERATIONS', label: 'Flotilla & Engine Boat Pilots' },
];

export default function TeamsPage() {
  const {
    teams,
    incidents,
    organizations,
    assignTeamToIncident,
    currentRole,
  } = useReliefStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpec, setSelectedSpec] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');

  // Deployment modal
  const [deployingTeam, setDeployingTeam] = useState<Team | null>(null);
  const [targetIncidentId, setTargetIncidentId] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Filtered teams
  const filteredTeams = useMemo(() => {
    return teams.filter((t) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          t.name.toLowerCase().includes(q) ||
          t.teamLeaderName.toLowerCase().includes(q) ||
          (t.vehicleOrBoatAssigned && t.vehicleOrBoatAssigned.toLowerCase().includes(q));
        if (!matches) return false;
      }

      if (selectedSpec !== 'ALL' && t.specialization !== selectedSpec) {
        return false;
      }

      if (selectedStatus !== 'ALL' && t.status !== selectedStatus) {
        return false;
      }

      return true;
    });
  }, [teams, searchQuery, selectedSpec, selectedStatus]);

  // Statistics
  const stats = useMemo(() => {
    const total = teams.length;
    const deployed = teams.filter((t) => t.status === 'DEPLOYED').length;
    const standby = teams.filter((t) => t.status === 'STANDBY').length;
    const totalMembers = teams.reduce((sum, t) => sum + t.memberCount, 0);

    return { total, deployed, standby, totalMembers };
  }, [teams]);

  // Active Incidents for deployment dropdown
  const activeIncidents = useMemo(() => {
    return incidents.filter((i) => i.status !== 'RESOLVED');
  }, [incidents]);

  const handleDeploySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deployingTeam || !targetIncidentId) return;

    assignTeamToIncident(targetIncidentId, deployingTeam.id);
    setToastMessage(`✓ Deployed ${deployingTeam.name} to incident #${targetIncidentId}. Flotilla status: DEPLOYED.`);
    setDeployingTeam(null);
    setTargetIncidentId('');
    setTimeout(() => setToastMessage(null), 4000);
  };

  const getSpecIcon = (spec: TeamSpecialization) => {
    switch (spec) {
      case 'SEARCH_AND_RESCUE':
      case 'BOAT_OPERATIONS':
        return Waves;
      case 'MEDICAL_FIRST_AID':
        return AlertTriangle;
      case 'LOGISTICS':
        return Truck;
      default:
        return Users;
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-mono flex items-center justify-between shadow-sm">
          <span>{toastMessage}</span>
          <button onClick={() => setToastMessage(null)} className="text-emerald-700 hover:text-emerald-950">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Radio className="w-4 h-4 text-cyan-600" />
            <span className="text-xs font-mono uppercase font-bold text-cyan-700 tracking-wider">
              Tactical Response Squads
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Field Flotillas & Response Taskforces
          </h1>
          <p className="text-xs text-slate-600 mt-0.5">
            12 specialized response teams equipped with motorized rescue boats, medical launches, and relief trucks.
          </p>
        </div>

        <Link
          href="/volunteers"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 shadow-xs transition-all flex-shrink-0"
        >
          <Users className="w-4 h-4 text-emerald-600" />
          Volunteer Roster (100)
        </Link>
      </div>

      {/* KPI Status Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <div className="text-[10px] uppercase font-mono text-slate-500">Total Units</div>
          <div className="text-2xl font-bold text-slate-900 font-mono mt-0.5">{stats.total}</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-white border border-cyan-200 shadow-sm">
          <div className="text-[10px] uppercase font-mono text-cyan-700 font-semibold">Active in Waterways</div>
          <div className="text-2xl font-bold text-cyan-600 font-mono mt-0.5">{stats.deployed}</div>
          <div className="text-[10px] text-cyan-700 mt-1 font-mono">Deployed to flood zones</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-white border border-emerald-200 shadow-sm">
          <div className="text-[10px] uppercase font-mono text-emerald-700 font-semibold">Ready on Standby</div>
          <div className="text-2xl font-bold text-emerald-600 font-mono mt-0.5">{stats.standby}</div>
          <div className="text-[10px] text-emerald-700 mt-1 font-mono">Staged at regional depots</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <div className="text-[10px] uppercase font-mono text-slate-500">Tactical Responders</div>
          <div className="text-2xl font-bold text-slate-900 font-mono mt-0.5">{stats.totalMembers}</div>
          <div className="text-[10px] text-slate-500 mt-1">Certified crew members</div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search team by name, leader, vehicle or boat equipment..."
              className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div>
            <select
              value={selectedSpec}
              onChange={(e) => setSelectedSpec(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-cyan-500"
            >
              {SPECIALIZATIONS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-cyan-500"
            >
              <option value="ALL">All Deployment Statuses</option>
              <option value="DEPLOYED">DEPLOYED (Active in mission)</option>
              <option value="STANDBY">STANDBY (Ready in base)</option>
              <option value="RESTING">RESTING (Crew rotation)</option>
              <option value="RETURNING">RETURNING (Convoy returning)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Teams Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredTeams.map((team) => {
          const Icon = getSpecIcon(team.specialization);
          const isDeployed = team.status === 'DEPLOYED';

          return (
            <div
              key={team.id}
              className={`p-5 rounded-2xl border transition-all shadow-sm flex flex-col justify-between ${
                isDeployed
                  ? 'bg-white border-cyan-200 hover:border-cyan-400'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 flex items-center gap-1">
                    <Icon className="w-3 h-3 text-cyan-600" />
                    {team.specialization.replace(/_/g, ' ')}
                  </span>

                  <span
                    className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                      isDeployed
                        ? 'bg-cyan-50 text-cyan-700 border border-cyan-200'
                        : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    }`}
                  >
                    {team.status}
                  </span>
                </div>

                <h3 className="font-bold text-slate-900 text-sm line-clamp-1 mb-1">
                  {team.name}
                </h3>

                <div className="text-xs text-slate-600 mb-3">
                  Leader: <strong className="text-slate-900">{team.teamLeaderName}</strong>{' '}
                  <span className="font-mono text-[10px] text-slate-500">({team.teamLeaderPhone})</span>
                </div>

                {/* Team Details Box */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs mb-3">
                  <div className="flex justify-between">
                    <span className="text-slate-500 text-[11px]">Crew Strength:</span>
                    <strong className="text-slate-900 font-mono">{team.memberCount} Responders</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 text-[11px]">Equipment Assigned:</span>
                    <span className="text-cyan-700 font-mono text-[11px] truncate max-w-[170px]">
                      {team.vehicleOrBoatAssigned || 'Engine Speedboats'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 text-[11px]">Mission Sector:</span>
                    <span className="text-amber-700 font-mono text-[11px]">
                      {team.assignedIncidentId ? `Incident #${team.assignedIncidentId}` : 'Regional Standby'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
                <span className="text-[10px] font-mono text-slate-500">
                  Unit ID: {team.id}
                </span>

                <button
                  onClick={() => {
                    setDeployingTeam(team);
                    if (activeIncidents.length > 0) setTargetIncidentId(activeIncidents[0].id);
                  }}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-cyan-50 hover:bg-cyan-100 text-cyan-800 border border-cyan-200 transition-colors flex items-center gap-1"
                >
                  <Compass className="w-3 h-3" />
                  Deploy Unit
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* =====================================================================
          DEPLOYMENT MODAL
      ===================================================================== */}
      {deployingTeam && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative space-y-4 animate-scaleUp">
            <div className="flex items-start justify-between pb-3 border-b border-slate-200">
              <div>
                <span className="text-[10px] font-mono text-cyan-700 font-bold uppercase tracking-wider">
                  Tactical Flotilla Tasking
                </span>
                <h3 className="text-lg font-bold text-slate-900 tracking-tight">
                  Deploy {deployingTeam.name}
                </h3>
              </div>
              <button
                onClick={() => setDeployingTeam(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs font-mono">
              <div className="flex justify-between">
                <span className="text-slate-500">Commander:</span>
                <span className="text-slate-900 font-semibold">{deployingTeam.teamLeaderName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Assigned Craft:</span>
                <span className="text-cyan-700">{deployingTeam.vehicleOrBoatAssigned}</span>
              </div>
            </div>

            <form onSubmit={handleDeploySubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Select Incident Sector *
                </label>
                <select
                  value={targetIncidentId}
                  onChange={(e) => setTargetIncidentId(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-cyan-500"
                >
                  {activeIncidents.map((inc) => (
                    <option key={inc.id} value={inc.id}>
                      [{inc.severity}] {inc.title} ({inc.location.upazila}, {inc.location.district})
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setDeployingTeam(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-cyan-600 hover:bg-cyan-700 text-white shadow-sm transition-all"
                >
                  Confirm Flotilla Dispatch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
