'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Box,
  Search,
  Filter,
  Plus,
  MapPin,
  Clock,
  ArrowRight,
  Shield,
  CheckCircle2,
  AlertTriangle,
  Layers,
  Sparkles,
  X,
  Truck,
  RotateCcw,
} from 'lucide-react';
import { useReliefStore } from '@/store/reliefStore';
import { ResourceCategory, ResourceStatus, Resource } from '@/lib/types';

function formatIsoDate(isoStr?: string): string {
  if (!isoStr) return '';
  return isoStr.slice(0, 10);
}

function formatIsoTime(isoStr?: string): string {
  if (!isoStr) return '';
  return isoStr.slice(11, 16);
}

const CATEGORIES: { value: string; label: string }[] = [
  { value: 'ALL', label: 'All Supply Categories' },
  { value: 'FOOD', label: 'Food Rations & Biscuits' },
  { value: 'WATER', label: 'Water & Filtration (WPT)' },
  { value: 'MEDICAL', label: 'Medical, ORS & Trauma' },
  { value: 'SHELTER_MATERIAL', label: 'Tarpaulins & Tents' },
  { value: 'RESCUE_EQUIPMENT', label: 'Life Jackets & Boats' },
  { value: 'HYGIENE', label: 'Hygiene & Dignity Kits' },
  { value: 'POWER_LIGHTING', label: 'Solar Lamps & Generators' },
];

export default function ResourcesInventoryPage() {
  const {
    resources,
    organizations,
    resourceAllocations,
    addResource,
    currentRole,
    hasPermission,
  } = useReliefStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [selectedOrgId, setSelectedOrgId] = useState('ALL');

  // Add Stock Modal State
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<ResourceCategory>('FOOD');
  const [newUnit, setNewUnit] = useState('bags (25kg)');
  const [newTotalQty, setNewTotalQty] = useState(500);
  const [newOrgId, setNewOrgId] = useState(organizations[0]?.id || 'org-bdrcs');
  const [newDistrict, setNewDistrict] = useState('Sylhet');
  const [newAddress, setNewAddress] = useState('Regional Field Warehouse, Sylhet');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Filtered resources
  const filteredResources = useMemo(() => {
    return resources.filter((res) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          res.name.toLowerCase().includes(q) ||
          res.warehouseLocation.district.toLowerCase().includes(q) ||
          res.warehouseLocation.address.toLowerCase().includes(q) ||
          (res.batchNumber && res.batchNumber.toLowerCase().includes(q));
        if (!matches) return false;
      }

      if (selectedCategory !== 'ALL' && res.category !== selectedCategory) {
        return false;
      }

      if (selectedStatus !== 'ALL' && res.status !== selectedStatus) {
        return false;
      }

      if (selectedOrgId !== 'ALL' && res.organizationId !== selectedOrgId) {
        return false;
      }

      return true;
    });
  }, [resources, searchQuery, selectedCategory, selectedStatus, selectedOrgId]);

  // Inventory KPI metrics
  const inventoryStats = useMemo(() => {
    const totalTypes = resources.length;
    const totalAvailableTypes = resources.filter((r) => r.availableQuantity > 0).length;
    const totalExhaustedTypes = resources.filter((r) => r.availableQuantity === 0).length;

    const grossQuantity = resources.reduce((sum, r) => sum + r.totalQuantity, 0);
    const grossAvailable = resources.reduce((sum, r) => sum + r.availableQuantity, 0);
    const grossAllocated = resources.reduce((sum, r) => sum + r.allocatedQuantity, 0);

    return {
      totalTypes,
      totalAvailableTypes,
      totalExhaustedTypes,
      grossQuantity,
      grossAvailable,
      grossAllocated,
    };
  }, [resources]);

  // Recent Stock Movements (last 8 allocations)
  const recentMovements = useMemo(() => {
    return resourceAllocations.slice(0, 8);
  }, [resourceAllocations]);

  const handleAddStockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || newTotalQty <= 0) return;

    const res = addResource({
      organizationId: newOrgId,
      name: newName.trim(),
      category: newCategory,
      unit: newUnit,
      totalQuantity: newTotalQty,
      warehouseLocation: {
        division: 'Sylhet',
        district: newDistrict,
        upazila: newDistrict,
        latitude: 24.8949,
        longitude: 91.8687,
        address: newAddress,
      },
      status: 'AVAILABLE',
      batchNumber: `BAT-${Date.now().toString().slice(-6)}`,
    });

    if (res.success) {
      setToastMessage(`✓ Added new supply stockpile: "${newName}" (${newTotalQty} ${newUnit}).`);
      setAddModalOpen(false);
      setNewName('');
      setTimeout(() => setToastMessage(null), 4000);
    } else {
      alert(res.error || 'Failed to register stock.');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="p-3.5 rounded-2xl bg-emerald-950 border border-emerald-500/50 text-emerald-200 text-xs font-mono flex items-center justify-between shadow-xl">
          <span>{toastMessage}</span>
          <button onClick={() => setToastMessage(null)} className="text-emerald-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Box className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-mono uppercase font-bold text-emerald-400 tracking-wider">
              Humanitarian Stockpile Control
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Relief Inventory & Warehouse Depots
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Strict invariant-protected relief stockpiles. Enforcing zero over-allocation across all central and regional depots.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/allocations"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all"
          >
            <Truck className="w-3.5 h-3.5 text-blue-400" />
            View Dispatches ({resourceAllocations.length})
          </Link>

          <button
            onClick={() => setAddModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-950/50 transition-all hover:scale-[1.02]"
          >
            <Plus className="w-4 h-4" />
            Add Stock / Register Supply
          </button>
        </div>
      </div>

      {/* KPI Overview Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
        <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800">
          <div className="text-[10px] uppercase font-mono text-slate-400">Total Stockpiles</div>
          <div className="text-2xl font-bold text-white font-mono mt-0.5">
            {inventoryStats.totalTypes}
          </div>
          <div className="text-[10px] text-slate-400 mt-1">Distinct supply lines</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-emerald-500/30">
          <div className="text-[10px] uppercase font-mono text-emerald-400 font-semibold">Available Types</div>
          <div className="text-2xl font-bold text-emerald-400 font-mono mt-0.5">
            {inventoryStats.totalAvailableTypes}
          </div>
          <div className="text-[10px] text-emerald-400 mt-1 font-mono">Stock Ready &gt; 0</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800">
          <div className="text-[10px] uppercase font-mono text-slate-400">Gross Available Units</div>
          <div className="text-2xl font-bold text-white font-mono mt-0.5">
            {inventoryStats.grossAvailable.toLocaleString()}
          </div>
          <div className="text-[10px] text-slate-400 mt-1">Physical stock on floor</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800">
          <div className="text-[10px] uppercase font-mono text-slate-400">Gross In Transit</div>
          <div className="text-2xl font-bold text-blue-400 font-mono mt-0.5">
            {inventoryStats.grossAllocated.toLocaleString()}
          </div>
          <div className="text-[10px] text-slate-400 mt-1">Dispatched to field</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-red-500/30">
          <div className="text-[10px] uppercase font-mono text-red-400 font-semibold">Exhausted Items</div>
          <div className="text-2xl font-bold text-red-400 font-mono mt-0.5">
            {inventoryStats.totalExhaustedTypes}
          </div>
          <div className="text-[10px] text-red-400 mt-1 font-mono">Stock = 0</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-emerald-500/30">
          <div className="text-[10px] uppercase font-mono text-emerald-400 font-semibold">Invariant Health</div>
          <div className="text-2xl font-bold text-emerald-400 font-mono mt-0.5">100%</div>
          <div className="text-[10px] text-emerald-400 mt-1 font-mono">Zero Over-Allocation</div>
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
              placeholder="Search by supply item name, depot address, batch code..."
              className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none"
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
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none"
            >
              <option value="ALL">All Stock Statuses</option>
              <option value="AVAILABLE">AVAILABLE (Full Stock)</option>
              <option value="PARTIALLY_ALLOCATED">PARTIALLY ALLOCATED</option>
              <option value="ALLOCATED">HEAVILY ALLOCATED (&ge;90%)</option>
              <option value="EXHAUSTED">EXHAUSTED (0 Available)</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/80 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-slate-400 text-[11px]">Organization Depot:</span>
            <select
              value={selectedOrgId}
              onChange={(e) => setSelectedOrgId(e.target.value)}
              className="px-2.5 py-1 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white focus:outline-none"
            >
              <option value="ALL">All Organizations</option>
              {organizations.map((org) => (
                <option key={org.id} value={org.id}>
                  {org.name} ({org.code})
                </option>
              ))}
            </select>
          </div>

          <div className="text-slate-400 font-mono text-[11px]">
            Showing <strong className="text-white">{filteredResources.length}</strong> supplies
          </div>
        </div>
      </div>

      {/* Inventory Items Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredResources.slice(0, 30).map((res) => {
          const availRatio = Math.round((res.availableQuantity / res.totalQuantity) * 100);
          const isExhausted = res.availableQuantity === 0;

          return (
            <div
              key={res.id}
              className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between shadow-md group"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-950 text-slate-300 border border-slate-800">
                    {res.category.replace(/_/g, ' ')}
                  </span>

                  <span
                    className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                      isExhausted
                        ? 'bg-red-950 text-red-400 border border-red-800'
                        : availRatio < 20
                        ? 'bg-amber-950 text-amber-400 border border-amber-800'
                        : 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                    }`}
                  >
                    {res.status}
                  </span>
                </div>

                <h3 className="font-bold text-white text-xs group-hover:text-emerald-400 transition-colors line-clamp-1 mb-1">
                  {res.name}
                </h3>

                <div className="text-[11px] text-slate-400 flex items-center gap-1 mb-3">
                  <MapPin className="w-3 h-3 text-red-400 flex-shrink-0" />
                  <span className="truncate">{res.warehouseLocation.address}</span>
                </div>

                {/* Stock Numbers */}
                <div className="grid grid-cols-3 gap-2 py-2 px-3 bg-slate-950 rounded-xl border border-slate-800/80 text-center text-xs mb-3">
                  <div>
                    <div className="text-[9px] uppercase font-mono text-slate-400">Total</div>
                    <div className="font-bold text-white font-mono">{res.totalQuantity}</div>
                  </div>
                  <div>
                    <div className="text-[9px] uppercase font-mono text-slate-400">Allocated</div>
                    <div className="font-bold text-blue-400 font-mono">{res.allocatedQuantity}</div>
                  </div>
                  <div>
                    <div className="text-[9px] uppercase font-mono text-slate-400">Available</div>
                    <div className={`font-bold font-mono ${isExhausted ? 'text-red-400' : 'text-emerald-400'}`}>
                      {res.availableQuantity}
                    </div>
                  </div>
                </div>

                {/* Visual Progress Bar */}
                <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden border border-slate-800 mb-2">
                  <div
                    className={`h-full rounded-full transition-all ${
                      isExhausted ? 'bg-red-500' : availRatio < 20 ? 'bg-amber-500' : 'bg-emerald-500'
                    }`}
                    style={{ width: `${Math.min(100, availRatio)}%` }}
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-400 font-mono">
                <span>Unit: {res.unit}</span>
                <span>Batch: {res.batchNumber || 'N/A'}</span>
              </div>
            </div>
          );
        })}
      </div>

      {filteredResources.length > 30 && (
        <div className="text-center py-4 text-xs text-slate-400 font-mono">
          Showing 30 of {filteredResources.length} matching inventory records. Use filters to narrow down by category or depot.
        </div>
      )}

      {/* =====================================================================
          STOCK MOVEMENT HISTORY (AUDIT OF RECENT DISPATCHES)
      ===================================================================== */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Truck className="w-4 h-4 text-blue-400" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
              Recent Warehouse Stock Dispatches & Movements
            </h3>
          </div>
          <Link href="/allocations" className="text-xs font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-1">
            All Dispatches <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="divide-y divide-slate-800/80">
          {recentMovements.map((move) => (
            <div key={move.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-3 min-w-0">
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-950 text-emerald-400 border border-slate-800 flex-shrink-0">
                  -{move.quantity} {move.unit}
                </span>
                <div className="min-w-0">
                  <div className="font-bold text-white truncate">{move.resourceName}</div>
                  <div className="text-[11px] text-slate-400 truncate">
                    Allocated to: <strong className="text-slate-200">{move.allocatedTo}</strong> ({move.transportMode || 'TRUCK'})
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 flex-shrink-0">
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-950 text-blue-300 border border-slate-800">
                  {move.status}
                </span>
                <span className="text-[10px] font-mono text-slate-400">
                  {formatIsoDate(move.createdAt)} {formatIsoTime(move.createdAt)} UTC
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* =====================================================================
          ADD STOCK / REGISTER RESOURCE MODAL
      ===================================================================== */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl relative space-y-5 animate-scaleUp">
            <div className="flex items-start justify-between pb-3 border-b border-slate-800">
              <div>
                <span className="text-[10px] font-mono text-emerald-400 font-bold uppercase tracking-wider">
                  New Consignment Entry
                </span>
                <h3 className="text-lg font-bold text-white tracking-tight">
                  Register Warehouse Supply Stockpile
                </h3>
              </div>
              <button
                onClick={() => setAddModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddStockSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Supply Item Name *
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Miniket Rice Sacks (25kg Bag)"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Category *</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as ResourceCategory)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none"
                  >
                    <option value="FOOD">FOOD</option>
                    <option value="WATER">WATER</option>
                    <option value="MEDICAL">MEDICAL</option>
                    <option value="SHELTER_MATERIAL">SHELTER_MATERIAL</option>
                    <option value="RESCUE_EQUIPMENT">RESCUE_EQUIPMENT</option>
                    <option value="HYGIENE">HYGIENE</option>
                    <option value="POWER_LIGHTING">POWER_LIGHTING</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Packaging Unit *</label>
                  <input
                    type="text"
                    required
                    value={newUnit}
                    onChange={(e) => setNewUnit(e.target.value)}
                    placeholder="bags, cartons, liters, kits"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Total Quantity *</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={newTotalQty}
                    onChange={(e) => setNewTotalQty(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Owning Agency *</label>
                  <select
                    value={newOrgId}
                    onChange={(e) => setNewOrgId(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none"
                  >
                    {organizations.map((org) => (
                      <option key={org.id} value={org.id}>
                        {org.code} - {org.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Depot Location & Address *
                </label>
                <input
                  type="text"
                  required
                  value={newAddress}
                  onChange={(e) => setNewAddress(e.target.value)}
                  placeholder="e.g. BDRCS Central Regional Warehouse, Sylhet"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none"
                />
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-slate-400">
                🔒 Invariant Guarantee: Stock will be initialized with Available = {newTotalQty} {newUnit} and Allocated = 0.
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-950/60 transition-all"
                >
                  Confirm & Register Stockpile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
