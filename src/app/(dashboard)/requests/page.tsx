'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  HeartHandshake,
  Search,
  Filter,
  AlertTriangle,
  Box,
  MapPin,
  Clock,
  CheckCircle2,
  PhoneCall,
  ArrowUpDown,
  X,
  Plus,
  Truck,
  Waves,
  Shield,
  Users,
  Copy,
  ChevronRight,
} from 'lucide-react';
import { useReliefStore } from '@/store/reliefStore';
import {
  sortEmergencyRequestsByPriority,
  getPriorityBadgeColor,
} from '@/lib/priority';
import {
  EmergencyRequest,
  RequestCategory,
  UrgencyLevel,
  RequestStatus,
  Resource,
} from '@/lib/types';

function formatIsoDate(isoStr?: string): string {
  if (!isoStr) return '';
  return isoStr.slice(0, 10);
}

function formatIsoTime(isoStr?: string): string {
  if (!isoStr) return '';
  return isoStr.slice(11, 16);
}

const CATEGORIES: { value: string; label: string }[] = [
  { value: 'ALL', label: 'All Relief Categories' },
  { value: 'DRY_FOOD', label: 'Dry Food (Chira, Gur, Biscuits)' },
  { value: 'DRINKING_WATER', label: 'Drinking Water & WPT' },
  { value: 'COOKED_FOOD', label: 'Cooked Meals (Khichuri)' },
  { value: 'MEDICAL_AID', label: 'Medical Aid & Saline' },
  { value: 'RESCUE_EVACUATION', label: 'Rescue & Boat Evacuation' },
  { value: 'SHELTER_KIT', label: 'Tarpaulin & Shelter Kits' },
  { value: 'BABY_CARE', label: 'Baby Food & Cereal' },
  { value: 'HYGIENE_KIT', label: 'Dignity & Hygiene Kits' },
  { value: 'POWER_LIGHTING', label: 'Solar Lights & Power' },
  { value: 'CLOTHING', label: 'Blankets & Clothing' },
];

export default function EmergencyRequestsPage() {
  const {
    emergencyRequests,
    resources,
    allocateResource,
    updateRequestStatus,
    currentRole,
    hasPermission,
  } = useReliefStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedUrgency, setSelectedUrgency] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [onlyDuplicates, setOnlyDuplicates] = useState(false);
  const [sortBy, setSortBy] = useState<'priority_desc' | 'priority_asc' | 'affected_desc' | 'date_desc'>('priority_desc');

  // Allocation Modal State
  const [allocatingRequest, setAllocatingRequest] = useState<EmergencyRequest | null>(null);
  const [selectedResourceId, setSelectedResourceId] = useState<string>('');
  const [allocationQuantity, setAllocationQuantity] = useState<number>(50);
  const [transportMode, setTransportMode] = useState<'BOAT' | 'TRUCK' | 'ON_FOOT'>('TRUCK');
  const [allocationNotes, setAllocationNotes] = useState('');
  const [modalFeedback, setModalFeedback] = useState<{ type: 'error' | 'success'; message: string } | null>(null);
  const [isSubmittingAlloc, setIsSubmittingAlloc] = useState(false);

  // General Toast Feedback
  const [globalToast, setGlobalToast] = useState<string | null>(null);

  // =========================================================================
  // DUPLICATE WARNING CHECK ENGINE
  // =========================================================================
  const duplicateMap = useMemo(() => {
    const map = new Map<string, { count: number; matchedIds: string[]; reason: string }>();

    for (let i = 0; i < emergencyRequests.length; i++) {
      const a = emergencyRequests[i];
      const matches: string[] = [];
      let reason = '';

      for (let j = 0; j < emergencyRequests.length; j++) {
        if (i === j) continue;
        const b = emergencyRequests[j];

        // Check 1: Identical phone number
        if (a.requesterPhone && b.requesterPhone && a.requesterPhone === b.requesterPhone) {
          matches.push(b.id);
          reason = `Matching telephone (${a.requesterPhone})`;
        }
        // Check 2: Same location + same category
        else if (
          a.location.district === b.location.district &&
          a.location.upazila === b.location.upazila &&
          a.category === b.category &&
          a.requesterName.toLowerCase() === b.requesterName.toLowerCase()
        ) {
          matches.push(b.id);
          reason = `Identical requester & category in ${a.location.upazila}`;
        }
      }

      if (matches.length > 0) {
        map.set(a.id, {
          count: matches.length,
          matchedIds: matches,
          reason,
        });
      }
    }

    return map;
  }, [emergencyRequests]);

  // Filter & Sort
  const filteredRequests = useMemo(() => {
    let result = [...emergencyRequests];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (r) =>
          r.requesterName.toLowerCase().includes(q) ||
          r.requesterPhone.toLowerCase().includes(q) ||
          r.location.district.toLowerCase().includes(q) ||
          r.location.upazila.toLowerCase().includes(q) ||
          r.details.toLowerCase().includes(q)
      );
    }

    if (selectedCategory !== 'ALL') {
      result = result.filter((r) => r.category === selectedCategory);
    }

    if (selectedUrgency !== 'ALL') {
      result = result.filter((r) => r.urgency === selectedUrgency);
    }

    if (selectedStatus !== 'ALL') {
      result = result.filter((r) => r.status === selectedStatus);
    }

    if (onlyDuplicates) {
      result = result.filter((r) => duplicateMap.has(r.id));
    }

    switch (sortBy) {
      case 'priority_desc':
        return sortEmergencyRequestsByPriority(result, 'desc');
      case 'priority_asc':
        return sortEmergencyRequestsByPriority(result, 'asc');
      case 'affected_desc':
        return result.sort((a, b) => b.affectedPeopleCount - a.affectedPeopleCount);
      case 'date_desc':
        return result.sort(
          (a, b) =>
            new Date(b.requestedAt || b.createdAt).getTime() -
            new Date(a.requestedAt || a.createdAt).getTime()
        );
      default:
        return result;
    }
  }, [emergencyRequests, searchQuery, selectedCategory, selectedUrgency, selectedStatus, onlyDuplicates, sortBy, duplicateMap]);

  // Selected resource for modal stock calculation
  const targetResource = useMemo(() => {
    return resources.find((r) => r.id === selectedResourceId);
  }, [resources, selectedResourceId]);

  // Over-allocation validation check
  const isOverAllocated = useMemo(() => {
    if (!targetResource) return false;
    return allocationQuantity > targetResource.availableQuantity;
  }, [targetResource, allocationQuantity]);

  // Open modal handler
  const handleOpenAllocationModal = (req: EmergencyRequest) => {
    setAllocatingRequest(req);
    setModalFeedback(null);
    setAllocationQuantity(Math.min(req.affectedPeopleCount * 2, 100));
    setAllocationNotes(`Direct dispatch for request ${req.id} in ${req.location.upazila}`);

    // Pre-select matching resource if possible
    const match = resources.find((r) => {
      if (req.category === 'DRY_FOOD' || req.category === 'COOKED_FOOD') return r.category === 'FOOD' && r.availableQuantity > 0;
      if (req.category === 'DRINKING_WATER') return r.category === 'WATER' && r.availableQuantity > 0;
      if (req.category === 'MEDICAL_AID') return r.category === 'MEDICAL' && r.availableQuantity > 0;
      if (req.category === 'SHELTER_KIT') return r.category === 'SHELTER_MATERIAL' && r.availableQuantity > 0;
      return r.availableQuantity > 0;
    });

    if (match) {
      setSelectedResourceId(match.id);
    } else if (resources.length > 0) {
      setSelectedResourceId(resources[0].id);
    }
  };

  // Submit allocation
  const handleExecuteAllocation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!allocatingRequest || !targetResource) return;

    if (isOverAllocated) {
      setModalFeedback({
        type: 'error',
        message: `Over-allocation Blocked: Requested ${allocationQuantity} ${targetResource.unit}, but only ${targetResource.availableQuantity} ${targetResource.unit} remain in stock.`,
      });
      return;
    }

    setIsSubmittingAlloc(true);

    const result = allocateResource({
      resourceId: targetResource.id,
      quantity: allocationQuantity,
      allocatedTo: `Request #${allocatingRequest.id} (${allocatingRequest.requesterName})`,
      emergencyRequestId: allocatingRequest.id,
      incidentId: allocatingRequest.incidentId,
      transportMode,
      notes: allocationNotes,
    });

    setIsSubmittingAlloc(false);

    if (result.success) {
      setGlobalToast(`✓ Successfully allocated ${allocationQuantity} ${targetResource.unit} of "${targetResource.name}". Stock updated!`);
      setAllocatingRequest(null);
      setTimeout(() => setGlobalToast(null), 4500);
    } else {
      setModalFeedback({
        type: 'error',
        message: result.error || 'Allocation could not be processed.',
      });
    }
  };

  const handleStatusChange = (requestId: string, status: RequestStatus) => {
    updateRequestStatus(requestId, status);
    setGlobalToast(`✓ Request status updated to "${status}".`);
    setTimeout(() => setGlobalToast(null), 3000);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Toast Alert */}
      {globalToast && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-mono flex items-center justify-between shadow-sm">
          <span>{globalToast}</span>
          <button onClick={() => setGlobalToast(null)} className="text-emerald-700 hover:text-emerald-950">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <HeartHandshake className="w-4 h-4 text-amber-600" />
            <span className="text-xs font-mono uppercase font-bold text-amber-700 tracking-wider">
              Citizen & Community Pipeline
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Emergency Assistance Requests
          </h1>
          <p className="text-xs text-slate-600 mt-0.5">
            Priority-ranked community requests with automated duplicate detection and stock-validated resource allocation.
          </p>
        </div>

        <Link
          href="/request-relief"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white shadow-sm transition-all hover:scale-[1.02] flex-shrink-0"
        >
          <Plus className="w-4 h-4" />
          Submit Relief Request
        </Link>
      </div>

      {/* Duplicate Alert Bar if duplicates exist */}
      {duplicateMap.size > 0 && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5 text-amber-800">
            <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
            <span>
              <strong>Duplicate Warning Alert:</strong> {duplicateMap.size} emergency requests match
              existing telephone numbers or local addresses.
            </span>
          </div>
          <button
            onClick={() => setOnlyDuplicates(!onlyDuplicates)}
            className={`px-3 py-1.5 rounded-xl font-bold font-mono text-xs transition-all flex items-center gap-1.5 ${
              onlyDuplicates
                ? 'bg-amber-600 text-white'
                : 'bg-white text-amber-800 border border-amber-300 hover:bg-amber-100'
            }`}
          >
            <Copy className="w-3.5 h-3.5" />
            {onlyDuplicates ? 'Show All Requests' : `Filter Suspected Duplicates (${duplicateMap.size})`}
          </button>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="md:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by requester name, phone, district, or needs..."
              className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-amber-500"
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <select
              value={selectedUrgency}
              onChange={(e) => setSelectedUrgency(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-amber-500"
            >
              <option value="ALL">All Urgency Levels</option>
              <option value="CRITICAL">Critical (Rooftop / Imminent)</option>
              <option value="HIGH">High (Zero food/water for 24h)</option>
              <option value="MEDIUM">Medium (Rations running low)</option>
              <option value="LOW">Low (Supplementary aid)</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 text-xs">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span className="text-slate-600 text-[11px]">Status:</span>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="px-2.5 py-1 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-amber-500"
              >
                <option value="ALL">All Statuses</option>
                <option value="PENDING">Pending Triage</option>
                <option value="ACKNOWLEDGED">Acknowledged</option>
                <option value="IN_PROGRESS">In Progress (Dispatched)</option>
                <option value="FULFILLED">Fulfilled</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-slate-600 text-[11px]">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="px-2.5 py-1 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none font-medium"
              >
                <option value="priority_desc">Priority (Highest First)</option>
                <option value="priority_asc">Priority (Lowest First)</option>
                <option value="affected_desc">Affected Count (Most)</option>
                <option value="date_desc">Request Time (Newest)</option>
              </select>
            </div>
          </div>

          <div className="text-slate-600 font-mono text-[11px]">
            Showing <strong className="text-slate-900">{filteredRequests.length}</strong> relief requests
          </div>
        </div>
      </div>

      {/* Requests List Cards */}
      <div className="space-y-4">
        {filteredRequests.map((req) => {
          const badge = getPriorityBadgeColor(req.priorityScore);
          const duplicate = duplicateMap.get(req.id);

          return (
            <div
              key={req.id}
              className={`p-5 rounded-2xl border transition-all shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
                duplicate
                  ? 'bg-white border-amber-300 hover:border-amber-400'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              {/* Left Details */}
              <div className="space-y-2 flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-lg text-xs font-mono font-bold bg-amber-50 text-amber-800 border border-amber-200">
                    {req.category.replace(/_/g, ' ')}
                  </span>

                  <span
                    className={`px-2 py-0.5 rounded-md text-xs font-mono font-bold border ${badge.bg} ${badge.text} ${badge.border}`}
                  >
                    Prio {req.priorityScore} • {badge.label}
                  </span>

                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-100 text-slate-700 border border-slate-200">
                    Status: {req.status}
                  </span>

                  {/* Duplicate warning badge */}
                  {duplicate && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-50 text-amber-800 border border-amber-300 flex items-center gap-1">
                      <Copy className="w-3 h-3" />
                      Suspected Duplicate ({duplicate.reason})
                    </span>
                  )}
                </div>

                <div>
                  <div className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <span>{req.requesterName}</span>
                    <span className="text-xs font-mono text-slate-500">({req.requesterPhone})</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    {req.details}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-red-600" />
                    {req.location.upazila}, {req.location.district}
                  </span>
                  <span>•</span>
                  <span>
                    Affected: <strong className="text-slate-900 font-mono">{req.affectedPeopleCount} people</strong>
                    {req.infantsCount ? ` (${req.infantsCount} infants)` : ''}
                    {req.elderlyCount ? ` (${req.elderlyCount} elderly)` : ''}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    {formatIsoDate(req.requestedAt)} {formatIsoTime(req.requestedAt)} UTC
                  </span>
                </div>
              </div>

              {/* Right Operational Controls */}
              <div className="flex flex-col sm:flex-row lg:flex-col items-start lg:items-end justify-between gap-3 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-200 flex-shrink-0">
                {/* Allocate Button */}
                <button
                  onClick={() => handleOpenAllocationModal(req)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-all hover:scale-[1.02]"
                >
                  <Box className="w-3.5 h-3.5" />
                  Allocate Relief Stock
                </button>

                {/* Status Dropdown */}
                <div className="flex items-center gap-1.5 text-xs w-full sm:w-auto">
                  <span className="text-slate-500 text-[10px]">Update:</span>
                  <select
                    value={req.status}
                    onChange={(e) => handleStatusChange(req.id, e.target.value as RequestStatus)}
                    className="px-2 py-1 rounded-lg bg-white border border-slate-300 text-xs text-slate-800 focus:outline-none focus:border-amber-500"
                  >
                    <option value="PENDING">PENDING</option>
                    <option value="ACKNOWLEDGED">ACKNOWLEDGED</option>
                    <option value="IN_PROGRESS">IN_PROGRESS</option>
                    <option value="FULFILLED">FULFILLED</option>
                    <option value="CANCELLED">CANCELLED</option>
                  </select>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* =====================================================================
          RESOURCE ALLOCATION MODAL (WITH REAL-TIME OVER-ALLOCATION VALIDATION)
      ===================================================================== */}
      {allocatingRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl relative space-y-5 animate-scaleUp">
            {/* Modal Header */}
            <div className="flex items-start justify-between pb-3 border-b border-slate-200">
              <div>
                <span className="text-[10px] font-mono text-emerald-700 font-bold uppercase tracking-wider">
                  Direct Stock Allocation
                </span>
                <h3 className="text-lg font-bold text-slate-900 tracking-tight">
                  Allocate Supplies for Request #{allocatingRequest.id}
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  Requester: {allocatingRequest.requesterName} ({allocatingRequest.affectedPeopleCount} people)
                </p>
              </div>

              <button
                onClick={() => setAllocatingRequest(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Invariant Alert / Feedback */}
            {modalFeedback && (
              <div
                className={`p-3 rounded-xl text-xs font-mono ${
                  modalFeedback.type === 'error'
                    ? 'bg-red-50 border border-red-200 text-red-700'
                    : 'bg-emerald-50 border border-emerald-200 text-emerald-700'
                }`}
              >
                {modalFeedback.message}
              </div>
            )}

            <form onSubmit={handleExecuteAllocation} className="space-y-4">
              {/* Select Resource from Inventory */}
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Select Warehouse Stockpile *
                </label>
                <select
                  value={selectedResourceId}
                  onChange={(e) => setSelectedResourceId(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-emerald-500 font-medium"
                >
                  {resources.map((res) => (
                    <option key={res.id} value={res.id}>
                      {res.name} (Stock: {res.availableQuantity} {res.unit} available)
                    </option>
                  ))}
                </select>
              </div>

              {/* Real-Time Stock Status Card */}
              {targetResource && (
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Total Warehouse Stock:</span>
                    <span className="font-mono text-slate-900">{targetResource.totalQuantity} {targetResource.unit}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Currently Available:</span>
                    <strong className="font-mono text-emerald-700 text-sm">
                      {targetResource.availableQuantity} {targetResource.unit}
                    </strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Depot Location:</span>
                    <span className="text-slate-700 font-mono text-[11px]">{targetResource.warehouseLocation.address}</span>
                  </div>
                </div>
              )}

              {/* Quantity to Allocate */}
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Quantity to Dispatch ({targetResource?.unit || 'units'}) *
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={allocationQuantity}
                  onChange={(e) => setAllocationQuantity(parseInt(e.target.value) || 0)}
                  className={`w-full px-3 py-2 bg-white border rounded-xl text-xs font-mono text-slate-900 focus:outline-none ${
                    isOverAllocated ? 'border-red-500 focus:border-red-500' : 'border-slate-300 focus:border-emerald-500'
                  }`}
                />

                {/* Over-allocation warning */}
                {isOverAllocated && targetResource && (
                  <p className="text-[11px] font-mono text-red-600 mt-1.5 flex items-center gap-1 font-bold">
                    <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                    Over-allocation Blocked: Requested {allocationQuantity} {targetResource.unit}, but only {targetResource.availableQuantity} {targetResource.unit} exist in warehouse!
                  </p>
                )}
              </div>

              {/* Transport Mode */}
              <div className="grid grid-cols-3 gap-2">
                {(['TRUCK', 'BOAT', 'ON_FOOT'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setTransportMode(mode)}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all text-center ${
                      transportMode === mode
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-400'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:text-slate-900'
                    }`}
                  >
                    {mode === 'BOAT' ? '🚤 Boat Flotilla' : mode === 'TRUCK' ? '🚚 Relief Truck' : '🚶 On Foot Squad'}
                  </button>
                ))}
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Convoy Dispatch Notes
                </label>
                <input
                  type="text"
                  value={allocationNotes}
                  onChange={(e) => setAllocationNotes(e.target.value)}
                  placeholder="e.g. Dispatched via Sylhet Highway to Ghat 4"
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Modal Buttons */}
              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setAllocatingRequest(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isOverAllocated || allocationQuantity <= 0 || isSubmittingAlloc}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  {isSubmittingAlloc ? 'Allocating...' : 'Confirm Allocation & Deduct Stock'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
