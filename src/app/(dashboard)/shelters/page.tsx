'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Building2,
  Search,
  Filter,
  Plus,
  MapPin,
  Users,
  CheckCircle2,
  AlertTriangle,
  PhoneCall,
  Clock,
  Sparkles,
  X,
  Shield,
  Layers,
  ArrowRight,
  Droplets,
  Sun,
  Activity,
} from 'lucide-react';
import { useReliefStore } from '@/store/reliefStore';
import { Shelter, ShelterType, ShelterStatus } from '@/lib/types';

function formatIsoDate(isoStr?: string): string {
  if (!isoStr) return '';
  return isoStr.slice(0, 10);
}

function formatIsoTime(isoStr?: string): string {
  if (!isoStr) return '';
  return isoStr.slice(11, 16);
}

const SHELTER_TYPES: { value: string; label: string }[] = [
  { value: 'ALL', label: 'All Shelter Types' },
  { value: 'CYCLONE_SHELTER', label: 'Cyclone Shelter (Mujib Killa)' },
  { value: 'SCHOOL', label: 'High School & Primary School' },
  { value: 'COLLEGE', label: 'Model College Campus' },
  { value: 'COMMUNITY_CENTER', label: 'Community Center / Parishad' },
  { value: 'TEMPORARY_CAMP', label: 'Temporary Flood Camp' },
  { value: 'HOSPITAL', label: 'Health Complex Sub-Station' },
  { value: 'MOSQUE_MADRASAH', label: 'Madrasah & Religious Center' },
];

export default function SheltersManagementPage() {
  const {
    shelters,
    addShelter,
    updateShelterOccupancy,
    admitEvacuees,
    dischargeEvacuees,
    activityLogs,
    currentRole,
  } = useReliefStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [filterFacilities, setFilterFacilities] = useState<string>('ALL');

  // Modals
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [occupancyModalShelter, setOccupancyModalShelter] = useState<Shelter | null>(null);
  const [targetOccupancyInput, setTargetOccupancyInput] = useState<number>(0);
  const [admitCountInput, setAdmitCountInput] = useState<number>(50);

  // New shelter form state
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState<ShelterType>('CYCLONE_SHELTER');
  const [newCapacity, setNewCapacity] = useState(1000);
  const [newDivision, setNewDivision] = useState('Sylhet');
  const [newDistrict, setNewDistrict] = useState('Sunamganj');
  const [newUpazila, setNewUpazila] = useState('Tahirpur');
  const [newAddress, setNewAddress] = useState('Tahirpur Model Embankment Road');
  const [newManager, setNewManager] = useState('');
  const [newPhone, setNewPhone] = useState('+8801711000000');

  // Toast / Feedback
  const [toastMessage, setToastMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Filtered Shelters
  const filteredShelters = useMemo(() => {
    return shelters.filter((s) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          s.name.toLowerCase().includes(q) ||
          s.district.toLowerCase().includes(q) ||
          s.upazila.toLowerCase().includes(q) ||
          (s.managerName && s.managerName.toLowerCase().includes(q));
        if (!matches) return false;
      }

      if (selectedType !== 'ALL' && s.type !== selectedType) {
        return false;
      }

      if (selectedStatus !== 'ALL' && s.status !== selectedStatus) {
        return false;
      }

      if (filterFacilities === 'SOLAR' && !s.facilities.solarPower) return false;
      if (filterFacilities === 'WATER' && !s.facilities.waterSupply) return false;
      if (filterFacilities === 'WOMEN' && !s.facilities.separateRoomsWomen) return false;
      if (filterFacilities === 'LIVESTOCK' && !s.facilities.livestockShelter) return false;

      return true;
    });
  }, [shelters, searchQuery, selectedType, selectedStatus, filterFacilities]);

  // Overall Statistics
  const stats = useMemo(() => {
    const total = shelters.length;
    const capacityTotal = shelters.reduce((sum, s) => sum + s.capacity, 0);
    const occupancyTotal = shelters.reduce((sum, s) => sum + s.currentOccupancy, 0);
    const availableTotal = capacityTotal - occupancyTotal;
    const nearOrFullCount = shelters.filter(
      (s) => s.status === 'NEAR_CAPACITY' || s.status === 'FULL'
    ).length;

    return {
      total,
      capacityTotal,
      occupancyTotal,
      availableTotal,
      nearOrFullCount,
      overallRatio: capacityTotal > 0 ? Math.round((occupancyTotal / capacityTotal) * 100) : 0,
    };
  }, [shelters]);

  // Shelter Activity History
  const shelterLogs = useMemo(() => {
    return activityLogs
      .filter((log) => log.entityType === 'SHELTER')
      .slice(0, 6);
  }, [activityLogs]);

  // Handle direct occupancy update
  const handleUpdateOccupancySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!occupancyModalShelter) return;

    const result = updateShelterOccupancy(occupancyModalShelter.id, targetOccupancyInput);
    if (result.success) {
      setToastMessage({
        type: 'success',
        text: `✓ Updated occupancy for "${occupancyModalShelter.name}" to ${targetOccupancyInput}/${occupancyModalShelter.capacity} evacuees.`,
      });
      setOccupancyModalShelter(null);
    } else {
      setToastMessage({
        type: 'error',
        text: `⚠️ Invariant Blocked: ${result.error}`,
      });
    }
    setTimeout(() => setToastMessage(null), 4500);
  };

  // Handle Quick Admission
  const handleQuickAdmit = (shelterId: string, shelterName: string, count: number) => {
    const res = admitEvacuees(shelterId, count, 'Disaster surge intake');
    if (res.success) {
      setToastMessage({
        type: 'success',
        text: `✓ Admitted ${count} evacuees to "${shelterName}". Capacity verified.`,
      });
    } else {
      setToastMessage({
        type: 'error',
        text: `⚠️ Capacity Limit Exceeded: ${res.error}`,
      });
    }
    setTimeout(() => setToastMessage(null), 4500);
  };

  // Handle Create Shelter Submit
  const handleCreateShelterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || newCapacity <= 0) return;

    const res = addShelter({
      name: newName.trim(),
      code: `SH-${newDistrict.slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-3)}`,
      type: newType,
      capacity: newCapacity,
      currentOccupancy: 0,
      location: {
        division: newDivision,
        district: newDistrict,
        upazila: newUpazila,
        address: newAddress,
        latitude: 24.8949,
        longitude: 91.8687,
      },
      managerName: newManager.trim() || 'Officer in Charge',
      managerPhone: newPhone.trim(),
      contactPerson: newManager.trim() || 'Officer in Charge',
      contactPhone: newPhone.trim(),
      district: newDistrict,
      upazila: newUpazila,
      facilities: {
        waterSupply: true,
        sanitation: true,
        medicalPost: true,
        electricity: true,
        solarPower: true,
        disabledAccess: true,
        separateRoomsWomen: true,
        cookingFacilities: true,
        livestockShelter: true,
      },
    });

    if (res.success) {
      setToastMessage({
        type: 'success',
        text: `✓ Registered new shelter "${newName}" (Capacity: ${newCapacity}).`,
      });
      setCreateModalOpen(false);
      setNewName('');
    } else {
      setToastMessage({
        type: 'error',
        text: `⚠️ ${res.error || 'Failed to register shelter.'}`,
      });
    }
    setTimeout(() => setToastMessage(null), 4500);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Toast Alert */}
      {toastMessage && (
        <div
          className={`p-3.5 rounded-2xl border text-xs font-mono flex items-center justify-between shadow-xl ${
            toastMessage.type === 'error'
              ? 'bg-red-950 border-red-500/50 text-red-200'
              : 'bg-emerald-950 border-emerald-500/50 text-emerald-200'
          }`}
        >
          <span>{toastMessage.text}</span>
          <button onClick={() => setToastMessage(null)} className="hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Building2 className="w-4 h-4 text-blue-400" />
            <span className="text-xs font-mono uppercase font-bold text-blue-400 tracking-wider">
              Safe Havens & Multi-Purpose Killas
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Cyclone & Flood Shelters Management
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Strict capacity protection invariant: occupancy cannot exceed maximum shelter capacity.
          </p>
        </div>

        <button
          onClick={() => setCreateModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-950/50 transition-all hover:scale-[1.02] flex-shrink-0"
        >
          <Plus className="w-4 h-4" />
          Register New Shelter
        </button>
      </div>

      {/* KPI Ribbon */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800">
          <div className="text-[10px] uppercase font-mono text-slate-400">Total Shelters</div>
          <div className="text-2xl font-bold text-white font-mono mt-0.5">{stats.total}</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800">
          <div className="text-[10px] uppercase font-mono text-slate-400">Total Bed Capacity</div>
          <div className="text-2xl font-bold text-white font-mono mt-0.5">
            {stats.capacityTotal.toLocaleString()}
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-blue-500/30">
          <div className="text-[10px] uppercase font-mono text-blue-400 font-semibold">Current Occupancy</div>
          <div className="text-2xl font-bold text-blue-400 font-mono mt-0.5">
            {stats.occupancyTotal.toLocaleString()}
          </div>
          <div className="text-[10px] text-slate-400 mt-1 font-mono">{stats.overallRatio}% utilized</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-emerald-500/30">
          <div className="text-[10px] uppercase font-mono text-emerald-400 font-semibold">Available Spaces</div>
          <div className="text-2xl font-bold text-emerald-400 font-mono mt-0.5">
            {stats.availableTotal.toLocaleString()}
          </div>
          <div className="text-[10px] text-emerald-400 mt-1 font-mono">Capacity Protected</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-red-500/30">
          <div className="text-[10px] uppercase font-mono text-red-400 font-semibold">High-Load Facilities</div>
          <div className="text-2xl font-bold text-red-400 font-mono mt-0.5">{stats.nearOrFullCount}</div>
          <div className="text-[10px] text-red-400 mt-1 font-mono">&ge; 85% or Full</div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="md:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search shelter by name, district, upazila, manager..."
              className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none"
            >
              {SHELTER_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none"
            >
              <option value="ALL">All Statuses</option>
              <option value="OPEN">OPEN (Available spaces)</option>
              <option value="NEAR_CAPACITY">NEAR CAPACITY (&ge;85%)</option>
              <option value="FULL">FULL (100% Occupied)</option>
              <option value="CLOSED">CLOSED</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/80 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-slate-400 text-[11px]">Special Facilities:</span>
            <select
              value={filterFacilities}
              onChange={(e) => setFilterFacilities(e.target.value)}
              className="px-2.5 py-1 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white focus:outline-none"
            >
              <option value="ALL">All Facilities</option>
              <option value="WOMEN">Must Have Separate Women Rooms</option>
              <option value="SOLAR">Must Have Solar Power System</option>
              <option value="WATER">Must Have Protected Water Supply</option>
              <option value="LIVESTOCK">Must Have Livestock Pen</option>
            </select>
          </div>

          <div className="text-slate-400 font-mono text-[11px]">
            Showing <strong className="text-white">{filteredShelters.length}</strong> shelters
          </div>
        </div>
      </div>

      {/* Shelters Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredShelters.map((s) => {
          const ratio = Math.round((s.currentOccupancy / s.capacity) * 100);
          const isFull = s.currentOccupancy >= s.capacity;
          const isNear = ratio >= 85 && !isFull;

          return (
            <div
              key={s.id}
              className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between shadow-md group"
            >
              <div>
                {/* Header */}
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-950 text-slate-300 border border-slate-800">
                    {s.type.replace(/_/g, ' ')}
                  </span>

                  <span
                    className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                      isFull
                        ? 'bg-red-950 text-red-400 border border-red-800'
                        : isNear
                        ? 'bg-amber-950 text-amber-400 border border-amber-800'
                        : 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                    }`}
                  >
                    {s.status} ({ratio}%)
                  </span>
                </div>

                <h3 className="font-bold text-white text-sm group-hover:text-blue-400 transition-colors line-clamp-1 mb-1">
                  {s.name}
                </h3>

                <div className="text-xs text-slate-400 flex items-center gap-1 mb-3">
                  <MapPin className="w-3.5 h-3.5 text-red-400 flex-shrink-0" />
                  <span className="truncate">{s.upazila}, {s.district}</span>
                </div>

                {/* Occupancy bar */}
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5 mb-3">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-400 text-[11px]">Occupancy:</span>
                    <strong className="text-white">
                      {s.currentOccupancy} / {s.capacity} evacuees
                    </strong>
                  </div>
                  <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className={`h-full rounded-full transition-all ${
                        isFull ? 'bg-red-500' : isNear ? 'bg-amber-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${Math.min(100, ratio)}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-0.5">
                    <span>Available Spaces:</span>
                    <strong className="text-emerald-400 font-mono font-bold">{s.availableSpace} left</strong>
                  </div>
                </div>

                {/* Facilities Badges */}
                <div className="flex flex-wrap gap-1 text-[10px] font-mono mb-3">
                  {s.facilities.waterSupply && (
                    <span className="px-1.5 py-0.5 rounded bg-slate-950 text-cyan-300 border border-slate-800">
                      💧 Water
                    </span>
                  )}
                  {s.facilities.solarPower && (
                    <span className="px-1.5 py-0.5 rounded bg-slate-950 text-amber-300 border border-slate-800">
                      ☀️ Solar
                    </span>
                  )}
                  {s.facilities.medicalPost && (
                    <span className="px-1.5 py-0.5 rounded bg-slate-950 text-red-300 border border-slate-800">
                      🏥 Medical
                    </span>
                  )}
                  {s.facilities.separateRoomsWomen && (
                    <span className="px-1.5 py-0.5 rounded bg-slate-950 text-purple-300 border border-slate-800">
                      🚺 Women Safe
                    </span>
                  )}
                </div>

                <div className="text-[11px] text-slate-400">
                  Manager: <strong className="text-slate-200">{s.managerName || 'Assigned Master'}</strong>{' '}
                  <span className="font-mono text-[10px]">({s.managerPhone})</span>
                </div>
              </div>

              {/* Actions */}
              <div className="pt-3 mt-3 border-t border-slate-800/80 flex items-center gap-2">
                <button
                  onClick={() => {
                    setOccupancyModalShelter(s);
                    setTargetOccupancyInput(s.currentOccupancy);
                  }}
                  className="flex-1 py-1.5 px-2 rounded-xl text-xs font-semibold bg-blue-600/30 hover:bg-blue-600/50 text-blue-200 border border-blue-500/40 transition-colors text-center"
                >
                  Set Occupancy
                </button>
                <button
                  onClick={() => handleQuickAdmit(s.id, s.name, 50)}
                  disabled={isFull}
                  className="py-1.5 px-3 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-slate-700 disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  +50
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* =====================================================================
          OCCUPANCY HISTORY / AUDIT STREAM
      ===================================================================== */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
              Recent Shelter Occupancy & Evacuee Intake Audit
            </h3>
          </div>
          <span className="text-xs text-slate-400 font-mono">
            Capacity Guard Audit Log
          </span>
        </div>

        <div className="divide-y divide-slate-800/80">
          {shelterLogs.map((log) => (
            <div key={log.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-3">
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-950 text-blue-300 border border-slate-800 flex-shrink-0">
                  {log.action.replace(/_/g, ' ')}
                </span>
                <div>
                  <span className="font-bold text-white">{log.userName}</span>{' '}
                  <span className="text-slate-400 text-[11px]">
                    {typeof log.details === 'string' ? log.details : JSON.stringify(log.details)}
                  </span>
                </div>
              </div>
              <span className="text-[10px] font-mono text-slate-400 flex-shrink-0">
                {formatIsoTime(log.timestamp)} UTC
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* =====================================================================
          UPDATE OCCUPANCY MODAL (WITH CAPACITY INVARIANT VALIDATION)
      ===================================================================== */}
      {occupancyModalShelter && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative space-y-4 animate-scaleUp">
            <div className="flex items-start justify-between pb-3 border-b border-slate-800">
              <div>
                <span className="text-[10px] font-mono text-blue-400 font-bold uppercase tracking-wider">
                  Capacity Invariant Guard
                </span>
                <h3 className="text-lg font-bold text-white tracking-tight">
                  Adjust Occupancy for {occupancyModalShelter.name}
                </h3>
              </div>
              <button
                onClick={() => setOccupancyModalShelter(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2 text-xs font-mono">
              <div className="flex justify-between">
                <span className="text-slate-400">Total Approved Capacity:</span>
                <strong className="text-white">{occupancyModalShelter.capacity} evacuees</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Current Count:</span>
                <span className="text-blue-400">{occupancyModalShelter.currentOccupancy} evacuees</span>
              </div>
            </div>

            <form onSubmit={handleUpdateOccupancySubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  New Headcount Occupancy:
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={targetOccupancyInput}
                  onChange={(e) => setTargetOccupancyInput(parseInt(e.target.value) || 0)}
                  className={`w-full px-3 py-2 bg-slate-950 border rounded-xl text-xs font-mono text-white focus:outline-none ${
                    targetOccupancyInput > occupancyModalShelter.capacity
                      ? 'border-red-500'
                      : 'border-slate-700 focus:border-blue-500'
                  }`}
                />

                {targetOccupancyInput > occupancyModalShelter.capacity && (
                  <p className="text-[11px] font-mono text-red-400 mt-1.5 flex items-center gap-1 font-bold">
                    <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                    Exceeds Capacity: Max limit is {occupancyModalShelter.capacity} evacuees ({targetOccupancyInput - occupancyModalShelter.capacity} over capacity)!
                  </p>
                )}
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setOccupancyModalShelter(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={targetOccupancyInput > occupancyModalShelter.capacity || targetOccupancyInput < 0}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-950/60 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  Save & Validate Invariant
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================================================
          CREATE SHELTER MODAL
      ===================================================================== */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl relative space-y-4 animate-scaleUp">
            <div className="flex items-start justify-between pb-3 border-b border-slate-800">
              <div>
                <span className="text-[10px] font-mono text-blue-400 font-bold uppercase tracking-wider">
                  New Safe Haven Registry
                </span>
                <h3 className="text-lg font-bold text-white tracking-tight">
                  Register Cyclone & Flood Shelter
                </h3>
              </div>
              <button
                onClick={() => setCreateModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateShelterSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Shelter Name *
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Companiganj Govt. High School Flood Refuge"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Type</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as ShelterType)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none"
                  >
                    <option value="CYCLONE_SHELTER">Cyclone Shelter (Mujib Killa)</option>
                    <option value="SCHOOL">School / College</option>
                    <option value="COMMUNITY_CENTER">Community Center</option>
                    <option value="TEMPORARY_CAMP">Temporary Camp</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Capacity (Evacuees) *</label>
                  <input
                    type="number"
                    min={50}
                    required
                    value={newCapacity}
                    onChange={(e) => setNewCapacity(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">District</label>
                  <input
                    type="text"
                    required
                    value={newDistrict}
                    onChange={(e) => setNewDistrict(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Upazila</label>
                  <input
                    type="text"
                    required
                    value={newUpazila}
                    onChange={(e) => setNewUpazila(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Shelter Manager Name</label>
                  <input
                    type="text"
                    required
                    value={newManager}
                    onChange={(e) => setNewManager(e.target.value)}
                    placeholder="Headmaster / Officer"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Contact Phone</label>
                  <input
                    type="tel"
                    required
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-950/60 transition-all"
                >
                  Register Shelter
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
