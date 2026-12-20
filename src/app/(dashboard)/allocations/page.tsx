'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Truck,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Clock,
  MapPin,
  Box,
  ArrowRight,
  X,
  Waves,
  Shield,
  FileText,
} from 'lucide-react';
import { useReliefStore } from '@/store/reliefStore';
import { AllocationStatus, ResourceAllocation } from '@/lib/types';

function formatIsoDate(isoStr?: string): string {
  if (!isoStr) return '';
  return isoStr.slice(0, 10);
}

function formatIsoTime(isoStr?: string): string {
  if (!isoStr) return '';
  return isoStr.slice(11, 16);
}

export default function AllocationsTrackingPage() {
  const {
    resourceAllocations,
    resources,
    cancelAllocation,
    currentRole,
    hasPermission,
  } = useReliefStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [selectedTransport, setSelectedTransport] = useState<string>('ALL');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Cancellation Modal State
  const [cancellingAlloc, setCancellingAlloc] = useState<ResourceAllocation | null>(null);
  const [cancelReason, setCancelReason] = useState('Convoy recalled due to high water / access cutoff');

  // Filtered allocations
  const filteredAllocations = useMemo(() => {
    return resourceAllocations.filter((alloc) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          alloc.resourceName.toLowerCase().includes(q) ||
          alloc.allocatedTo.toLowerCase().includes(q) ||
          alloc.id.toLowerCase().includes(q) ||
          (alloc.notes && alloc.notes.toLowerCase().includes(q));
        if (!matches) return false;
      }

      if (selectedStatus !== 'ALL' && alloc.status !== selectedStatus) {
        return false;
      }

      if (selectedTransport !== 'ALL' && alloc.transportMode !== selectedTransport) {
        return false;
      }

      return true;
    });
  }, [resourceAllocations, searchQuery, selectedStatus, selectedTransport]);

  // Status counts
  const statusCounts = useMemo(() => {
    return {
      total: resourceAllocations.length,
      dispatched: resourceAllocations.filter((a) => a.status === 'DISPATCHED').length,
      delivered: resourceAllocations.filter((a) => a.status === 'DELIVERED').length,
      planned: resourceAllocations.filter((a) => a.status === 'PLANNED').length,
      cancelled: resourceAllocations.filter((a) => a.status === 'CANCELLED').length,
    };
  }, [resourceAllocations]);

  // Execute cancellation and restore stock
  const handleConfirmCancel = () => {
    if (!cancellingAlloc) return;

    const res = cancelAllocation(cancellingAlloc.id, cancelReason);
    if (res.success) {
      setToastMessage(
        `✓ Allocation #${cancellingAlloc.id} cancelled. ${cancellingAlloc.quantity} ${cancellingAlloc.unit} restored to warehouse inventory!`
      );
      setCancellingAlloc(null);
      setTimeout(() => setToastMessage(null), 4500);
    } else {
      alert(res.error || 'Failed to cancel allocation.');
    }
  };

  const getTransportIcon = (mode?: string) => {
    switch (mode) {
      case 'BOAT':
        return Waves;
      case 'TRUCK':
        return Truck;
      default:
        return Box;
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
            <Truck className="w-4 h-4 text-blue-600" />
            <span className="text-xs font-mono uppercase font-bold text-blue-700 tracking-wider">
              Logistics & Distribution Tracking
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Relief Supply Dispatches & Movements
          </h1>
          <p className="text-xs text-slate-600 mt-0.5">
            Audit trail of active relief convoys, boat flotillas, and deliveries with two-way stock restoration capability.
          </p>
        </div>

        <Link
          href="/resources"
          className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 shadow-xs transition-all flex-shrink-0"
        >
          <Box className="w-3.5 h-3.5 text-emerald-600" />
          Warehouse Inventory
        </Link>
      </div>

      {/* KPI Status Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <div className="text-[10px] uppercase font-mono text-slate-500">Total Dispatches</div>
          <div className="text-2xl font-bold text-slate-900 font-mono mt-0.5">{statusCounts.total}</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-white border border-blue-200 shadow-sm">
          <div className="text-[10px] uppercase font-mono text-blue-700 font-semibold">In Transit</div>
          <div className="text-2xl font-bold text-blue-600 font-mono mt-0.5">{statusCounts.dispatched}</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-white border border-emerald-200 shadow-sm">
          <div className="text-[10px] uppercase font-mono text-emerald-700 font-semibold">Delivered Safe</div>
          <div className="text-2xl font-bold text-emerald-600 font-mono mt-0.5">{statusCounts.delivered}</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-white border border-amber-200 shadow-sm">
          <div className="text-[10px] uppercase font-mono text-amber-700 font-semibold">Planned Queue</div>
          <div className="text-2xl font-bold text-amber-600 font-mono mt-0.5">{statusCounts.planned}</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-white border border-red-200 shadow-sm">
          <div className="text-[10px] uppercase font-mono text-red-700 font-semibold">Cancelled</div>
          <div className="text-2xl font-bold text-red-600 font-mono mt-0.5">{statusCounts.cancelled}</div>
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
              placeholder="Search by recipient, supply item, ID, or notes..."
              className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-500"
            >
              <option value="ALL">All Dispatch Statuses</option>
              <option value="DISPATCHED">DISPATCHED (In Transit)</option>
              <option value="DELIVERED">DELIVERED (Confirmed)</option>
              <option value="PLANNED">PLANNED (Staging Area)</option>
              <option value="CANCELLED">CANCELLED (Restored)</option>
            </select>
          </div>

          <div>
            <select
              value={selectedTransport}
              onChange={(e) => setSelectedTransport(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-500"
            >
              <option value="ALL">All Transport Modes</option>
              <option value="BOAT">🚤 Boat Flotilla</option>
              <option value="TRUCK">🚚 Relief Truck</option>
              <option value="ON_FOOT">🚶 Foot Squad</option>
            </select>
          </div>
        </div>
      </div>

      {/* Dispatches List Cards */}
      <div className="space-y-3">
        {filteredAllocations.map((alloc) => {
          const Icon = getTransportIcon(alloc.transportMode);
          const isCancelled = alloc.status === 'CANCELLED';
          const isDelivered = alloc.status === 'DELIVERED';

          return (
            <div
              key={alloc.id}
              className={`p-4 sm:p-5 rounded-2xl border transition-all shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                isCancelled
                  ? 'bg-slate-100 border-slate-200 opacity-75'
                  : isDelivered
                  ? 'bg-white border-emerald-200'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="space-y-1.5 flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-mono font-bold bg-blue-50 text-blue-700 border border-blue-200">
                    <Icon className="w-3.5 h-3.5 text-blue-600" />
                    {alloc.transportMode || 'TRUCK'}
                  </span>

                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                      isCancelled
                        ? 'bg-red-50 text-red-700 border border-red-200'
                        : isDelivered
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-blue-50 text-blue-700 border border-blue-200'
                    }`}
                  >
                    {alloc.status}
                  </span>

                  <span className="text-[10px] font-mono text-slate-500">
                    ID: #{alloc.id}
                  </span>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    {alloc.quantity} {alloc.unit} of{' '}
                    <span className="text-emerald-700">{alloc.resourceName}</span>
                  </h3>
                  <div className="text-xs text-slate-600 mt-0.5">
                    Target: <strong className="text-slate-900">{alloc.allocatedTo}</strong>
                  </div>
                  {alloc.notes && (
                    <p className="text-[11px] text-slate-500 mt-0.5 italic">
                      &quot;{alloc.notes}&quot;
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-4 text-slate-500 pt-1 font-mono text-[11px]">
                  <span>Authorized by: <strong className="text-slate-700">{alloc.allocatedBy}</strong></span>
                  <span>•</span>
                  <span>Dispatched: {formatIsoDate(alloc.createdAt)} {formatIsoTime(alloc.createdAt)} UTC</span>
                  {alloc.deliveredAt && (
                    <>
                      <span>•</span>
                      <span className="text-emerald-700">Delivered: {formatIsoDate(alloc.deliveredAt)}</span>
                    </>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 pt-3 md:pt-0 border-t md:border-t-0 border-slate-200 flex-shrink-0">
                {!isCancelled && (
                  <button
                    onClick={() => setCancellingAlloc(alloc)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-red-600" />
                    Recall & Restore Stock
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* =====================================================================
          CANCELLATION & STOCK RESTORATION CONFIRMATION MODAL
      ===================================================================== */}
      {cancellingAlloc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative space-y-4 animate-scaleUp">
            <div className="flex items-start justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2 text-red-600">
                <RotateCcw className="w-5 h-5" />
                <h3 className="text-base font-bold text-slate-900">
                  Cancel Allocation & Restore Inventory
                </h3>
              </div>
              <button
                onClick={() => setCancellingAlloc(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to recall and cancel allocation <strong>#{cancellingAlloc.id}</strong>?
            </p>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Quantity to Restore:</span>
                <strong className="text-emerald-700 font-mono">
                  +{cancellingAlloc.quantity} {cancellingAlloc.unit}
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Item:</span>
                <span className="text-slate-900 font-medium truncate max-w-[200px]">{cancellingAlloc.resourceName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Original Destination:</span>
                <span className="text-slate-700 truncate max-w-[200px]">{cancellingAlloc.allocatedTo}</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Reason for Recall / Cancellation:
              </label>
              <input
                type="text"
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-red-500"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setCancellingAlloc(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50"
              >
                Keep Active
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-700 text-white shadow-sm transition-all"
              >
                Confirm Recall & Restore Stock
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
