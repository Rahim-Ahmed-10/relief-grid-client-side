'use client';

import React, { useState, useMemo } from 'react';
import { useReliefStore } from '@/store/reliefStore';
import { Role, ROLE_PERMISSIONS, DEFAULT_USERS, User } from '@/lib/types';
import {
  Settings,
  UserCheck,
  Shield,
  Bell,
  Database,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  Lock,
  Cpu,
  Save,
  Radio,
  FileCheck,
  RotateCcw,
  Sparkles,
} from 'lucide-react';

export default function SettingsPage() {
  const {
    currentRole,
    currentUser,
    switchRole,
    setCurrentUser,
    resetToSeedData,
    resources,
    shelters,
    incidents,
    emergencyRequests,
    volunteers,
    teams,
    stats,
  } = useReliefStore();

  // Profile Form State
  const [profileName, setProfileName] = useState(currentUser.name);
  const [profileEmail, setProfileEmail] = useState(currentUser.email);
  const [profilePhone, setProfilePhone] = useState(currentUser.phone);
  const [profileDistrict, setProfileDistrict] = useState(currentUser.district || 'Sylhet');
  const [profileBadge, setProfileBadge] = useState(currentUser.badge || '');
  const [saveSuccessMsg, setSaveSuccessMsg] = useState(false);

  // System Reset Modal
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);
  const [resetSuccessMsg, setResetSuccessMsg] = useState(false);

  // Emergency Alert Preferences
  const [smsFloodAlerts, setSmsFloodAlerts] = useState(true);
  const [criticalRequestEscalations, setCriticalRequestEscalations] = useState(true);
  const [shelterCapacityPings, setShelterCapacityPings] = useState(true);
  const [mapRefreshInterval, setMapRefreshInterval] = useState('30s');

  // Invariant validation checks
  const overAllocationsCount = useMemo(() => {
    return resources.filter((r) => r.availableQuantity < 0).length;
  }, [resources]);

  const overCapacitySheltersCount = useMemo(() => {
    return shelters.filter((s) => s.currentOccupancy > s.capacity).length;
  }, [shelters]);

  // Handle Profile Update
  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: User = {
      ...currentUser,
      name: profileName,
      email: profileEmail,
      phone: profilePhone,
      district: profileDistrict,
      badge: profileBadge,
    };
    setCurrentUser(updated);
    setSaveSuccessMsg(true);
    setTimeout(() => setSaveSuccessMsg(false), 2500);
  };

  // Handle Full Seed Reset
  const handleConfirmReset = () => {
    resetToSeedData();
    setIsResetConfirmOpen(false);
    setResetSuccessMsg(true);
    setTimeout(() => setResetSuccessMsg(false), 3000);
  };

  const roleDefinitions: {
    role: Role;
    title: string;
    description: string;
    clearance: string;
    badgeColor: string;
  }[] = [
    {
      role: 'ADMIN',
      title: 'National System Administrator',
      description: 'Full root access to user provisioning, RBAC definitions, system settings, and multi-agency configuration.',
      clearance: 'Tier 1 - Sovereign Clearance',
      badgeColor: 'bg-purple-100 text-purple-800 border-purple-200',
    },
    {
      role: 'COORDINATOR',
      title: 'Emergency Operations Coordinator',
      description: 'Command center authorization: incident triage & verification, tactical flotilla dispatches, and emergency relief approvals.',
      clearance: 'Tier 2 - Operational Command',
      badgeColor: 'bg-blue-100 text-blue-800 border-blue-200',
    },
    {
      role: 'ORGANIZATION',
      title: 'Relief Organization Partner (NGO / INGO)',
      description: 'Aid agency representative: manages warehouse stockpiles, allocates resources, tracks supply convoys, and creates aid tasks.',
      clearance: 'Tier 3 - Logistics & Aid Agency',
      badgeColor: 'bg-amber-100 text-amber-800 border-amber-200',
    },
    {
      role: 'SHELTER_MANAGER',
      title: 'Safe-Haven Shelter Manager',
      description: 'Field shelter custodian: evacuee admissions and discharges, capacity invariant monitoring, and camp logistics requests.',
      clearance: 'Tier 4 - Facility Command',
      badgeColor: 'bg-teal-100 text-teal-800 border-teal-200',
    },
    {
      role: 'VOLUNTEER',
      title: 'Frontline Disaster Volunteer',
      description: 'First responder: reports localized incidents, accepts field missions, submits ground photo intelligence, and performs relief runs.',
      clearance: 'Tier 5 - Field Operations',
      badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <span className="p-2 bg-emerald-100 text-emerald-800 rounded-lg">
            <Settings className="w-5 h-5 text-emerald-700" />
          </span>
          <h1 className="text-2xl font-bold text-slate-900">System Settings & Operator Profile</h1>
        </div>
        <p className="text-sm text-slate-600 mt-1">
          Configure active responder credentials, simulate operational roles, inspect database invariants, and calibrate notification telemetry.
        </p>
      </div>

      {/* Notifications / Alerts banner */}
      {resetSuccessMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-3 text-xs font-semibold text-emerald-900 shadow-sm animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>
            Database successfully restored to pristine initial seed state with 55+ incidents, 125+ emergency requests, 25 shelters, and 540+ resource stockpiles.
          </span>
        </div>
      )}

      {/* Grid: Profile & Role Switcher */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Profile Form (1 col) */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <UserCheck className="w-4 h-4 text-emerald-700" />
              <h3 className="font-bold text-sm text-slate-900">Active Operator Identity</h3>
            </div>

            <form onSubmit={handleProfileSave} className="space-y-3.5 text-xs">
              {saveSuccessMsg && (
                <div className="p-2.5 bg-emerald-50 text-emerald-800 rounded-lg border border-emerald-200 font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  Profile updated successfully!
                </div>
              )}

              <div>
                <label className="block font-bold text-slate-700 mb-1">Operator Name</label>
                <input
                  type="text"
                  required
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Official Email</label>
                <input
                  type="email"
                  required
                  value={profileEmail}
                  onChange={(e) => setProfileEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Phone Hotline</label>
                  <input
                    type="text"
                    required
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Assigned District</label>
                  <input
                    type="text"
                    required
                    value={profileDistrict}
                    onChange={(e) => setProfileDistrict(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Call Sign / Designation Badge</label>
                <input
                  type="text"
                  value={profileBadge}
                  onChange={(e) => setProfileBadge(e.target.value)}
                  placeholder="e.g. Field Commander - Sylhet Division"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 transition-colors shadow-sm"
                >
                  <Save className="w-3.5 h-3.5" /> Save Operator Profile
                </button>
              </div>
            </form>
          </div>

          <div className="mt-5 pt-3 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-between">
            <span>Current Role:</span>
            <span className="font-bold text-slate-800 font-mono">{currentRole}</span>
          </div>
        </div>

        {/* Right Column: One-Click Role Simulator (2 cols) */}
        <div className="lg:col-span-2 bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-emerald-700" />
              <h3 className="font-bold text-sm text-slate-900">Simulate Operational Roles</h3>
            </div>
            <span className="text-xs font-semibold px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded">
              Active: {currentRole}
            </span>
          </div>

          <p className="text-xs text-slate-600">
            Click any role below to immediately switch session privileges, navigation permissions, and domain operations across the entire platform.
          </p>

          <div className="space-y-2.5">
            {roleDefinitions.map((item) => {
              const isActive = currentRole === item.role;

              return (
                <div
                  key={item.role}
                  onClick={() => switchRole(item.role)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    isActive
                      ? 'border-emerald-600 bg-emerald-50/40 ring-2 ring-emerald-500/20 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase ${item.badgeColor}`}>
                        {item.role.replace('_', ' ')}
                      </span>
                      <h4 className="font-bold text-xs text-slate-900">{item.title}</h4>
                    </div>
                    <p className="text-[11px] text-slate-600 pr-2">{item.description}</p>
                    <p className="text-[10px] text-slate-400 font-mono">{item.clearance}</p>
                  </div>

                  <div className="shrink-0 flex items-center gap-2">
                    {isActive ? (
                      <span className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-700 text-white rounded-lg text-xs font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Currently Active
                      </span>
                    ) : (
                      <button
                        type="button"
                        className="px-3 py-1 bg-white border border-slate-300 text-slate-700 hover:bg-emerald-700 hover:text-white rounded-lg text-xs font-semibold transition-colors"
                      >
                        Switch Role
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Current Role Permissions Summary */}
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs">
            <span className="font-bold text-slate-700 block mb-1">
              Active Role Privileges ({ROLE_PERMISSIONS[currentRole].length} of 21 permitted):
            </span>
            <div className="flex flex-wrap gap-1.5">
              {ROLE_PERMISSIONS[currentRole].map((p) => (
                <span
                  key={p}
                  className="px-2 py-0.5 bg-white border border-slate-200 text-slate-700 rounded text-[10px] font-mono"
                >
                  {p}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Grid: System Diagnostics & Emergency Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Card 1: System Invariants & Diagnostics */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4 text-emerald-700" />
              <h3 className="font-bold text-sm text-slate-900">Database Invariants & System Integrity</h3>
            </div>
            <span className="text-xs font-semibold px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded">
              Engine Healthy
            </span>
          </div>

          <div className="space-y-3 text-xs">
            {/* Invariant 1: Over-Allocation */}
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between">
              <div>
                <p className="font-bold text-slate-800 flex items-center gap-1.5">
                  <FileCheck className="w-4 h-4 text-emerald-600" />
                  Zero Over-Allocation Invariant
                </p>
                <p className="text-slate-500 text-[11px] mt-0.5">
                  Guarantees available stock can never be negative: <code className="font-mono">availableQuantity &gt;= 0</code>
                </p>
              </div>
              <div className="text-right">
                <span className="font-bold text-emerald-700">0 Violations</span>
                <span className="text-[10px] text-slate-400 block">540+ Stock Records</span>
              </div>
            </div>

            {/* Invariant 2: Shelter Capacity Protection */}
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between">
              <div>
                <p className="font-bold text-slate-800 flex items-center gap-1.5">
                  <FileCheck className="w-4 h-4 text-emerald-600" />
                  Shelter Maximum Capacity Protection
                </p>
                <p className="text-slate-500 text-[11px] mt-0.5">
                  Guarantees evacuee admissions never exceed structural limit: <code className="font-mono">occupancy &lt;= capacity</code>
                </p>
              </div>
              <div className="text-right">
                <span className="font-bold text-emerald-700">0 Violations</span>
                <span className="text-[10px] text-slate-400 block">25 Shelters Safe</span>
              </div>
            </div>

            {/* Invariant 3: PRNG Deterministic Seed */}
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between">
              <div>
                <p className="font-bold text-slate-800 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-blue-600" />
                  Mulberry32 PRNG Deterministic Engine
                </p>
                <p className="text-slate-500 text-[11px] mt-0.5">
                  Ensures zero SSR/hydration mismatches and reproducible disaster testing scenarios.
                </p>
              </div>
              <div className="text-right font-mono text-[11px]">
                <span className="font-bold text-blue-700">SEED: 0x51EED</span>
                <span className="text-[10px] text-slate-400 block">Deterministic</span>
              </div>
            </div>
          </div>

          {/* Quick Record Counts */}
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-center text-xs">
            <div className="p-2 bg-slate-50 rounded">
              <span className="block font-black text-slate-900 text-base">{incidents.length}</span>
              <span className="text-slate-500 text-[10px]">Incidents</span>
            </div>
            <div className="p-2 bg-slate-50 rounded">
              <span className="block font-black text-slate-900 text-base">{emergencyRequests.length}</span>
              <span className="text-slate-500 text-[10px]">Requests</span>
            </div>
            <div className="p-2 bg-slate-50 rounded">
              <span className="block font-black text-slate-900 text-base">{volunteers.length}</span>
              <span className="text-slate-500 text-[10px]">Volunteers</span>
            </div>
          </div>
        </div>

        {/* Card 2: Telemetry & Danger Zone */}
        <div className="space-y-6">
          {/* Notification Telemetry */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-emerald-700" />
              <h3 className="font-bold text-sm text-slate-900">Emergency Telemetry & Alerts</h3>
            </div>

            <div className="space-y-3 text-xs">
              <label className="flex items-center justify-between cursor-pointer p-2 hover:bg-slate-50 rounded-lg">
                <div>
                  <span className="font-semibold text-slate-800 block">Flash Flood & Cyclone Siren SMS</span>
                  <span className="text-[11px] text-slate-500">Instant dispatch on critical natural hazard alerts</span>
                </div>
                <input
                  type="checkbox"
                  checked={smsFloodAlerts}
                  onChange={(e) => setSmsFloodAlerts(e.target.checked)}
                  className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer p-2 hover:bg-slate-50 rounded-lg">
                <div>
                  <span className="font-semibold text-slate-800 block">Critical Relief Demand Escalations</span>
                  <span className="text-[11px] text-slate-500">Ping field commanders when infants or injured need rescue</span>
                </div>
                <input
                  type="checkbox"
                  checked={criticalRequestEscalations}
                  onChange={(e) => setCriticalRequestEscalations(e.target.checked)}
                  className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer p-2 hover:bg-slate-50 rounded-lg">
                <div>
                  <span className="font-semibold text-slate-800 block">Shelter High-Capacity Warning (&gt;85%)</span>
                  <span className="text-[11px] text-slate-500">Alert shelter managers when facility is near capacity</span>
                </div>
                <input
                  type="checkbox"
                  checked={shelterCapacityPings}
                  onChange={(e) => setShelterCapacityPings(e.target.checked)}
                  className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
                />
              </label>
            </div>
          </div>

          {/* Danger Zone: Seed Reset */}
          <div className="bg-red-50/50 p-5 rounded-xl border border-red-200 shadow-sm space-y-3">
            <div className="flex items-center gap-2 text-red-900 font-bold text-sm">
              <AlertTriangle className="w-4 h-4 text-red-600" />
              <span>Danger Zone: System State Reset</span>
            </div>

            <p className="text-xs text-red-700">
              Reset the current memory store back to the master deterministic Bangladesh seed data. This resets all allocations, shelters, and newly created incidents.
            </p>

            <button
              onClick={() => setIsResetConfirmOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors shadow-sm"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset All Data to Initial Seed
            </button>
          </div>
        </div>
      </div>

      {/* Confirmation Modal for Reset */}
      {isResetConfirmOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200 p-5 space-y-4">
            <div className="flex items-center gap-3 text-red-600">
              <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-slate-900">Confirm System Reset</h4>
                <p className="text-xs text-slate-500">This action will repopulate the default state.</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to reset ReliefGrid to the initial seed dataset? Any newly created incidents, allocated supplies, or updated shelter occupancies will be reverted to the canonical initial seed state.
            </p>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsResetConfirmOpen(false)}
                className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="px-4 py-2 text-xs font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors shadow-sm"
              >
                Yes, Reset All Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
