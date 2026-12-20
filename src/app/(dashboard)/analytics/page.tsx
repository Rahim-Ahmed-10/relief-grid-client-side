'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useReliefStore } from '@/store/reliefStore';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  ComposedChart,
  Area,
  Line,
} from 'recharts';
import {
  BarChart3,
  Download,
  FileSpreadsheet,
  FileCode2,
  TrendingUp,
  AlertTriangle,
  Home,
  Package,
  Users,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  ShieldCheck,
  Building2,
  Layers,
} from 'lucide-react';
import { Incident, EmergencyRequest, Shelter, Resource } from '@/lib/types';
import { formatNumber } from '@/lib/format';

// Palette for rich visual charts
const COLORS = ['#059669', '#2563eb', '#d97706', '#dc2626', '#7c3aed', '#0891b2', '#ea580c', '#4b5563'];
const PIE_COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

export default function AnalyticsPage() {
  const {
    incidents,
    emergencyRequests,
    shelters,
    resources,
    resourceAllocations,
    stats,
    canViewAnalytics,
  } = useReliefStore();

  const [isMounted, setIsMounted] = useState<boolean>(false);
  const [downloadingExport, setDownloadingExport] = useState<string | null>(null);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // 1. Incidents grouped by Disaster Type
  const incidentsByTypeData = useMemo(() => {
    const counts: Record<string, { count: number; affected: number }> = {};
    incidents.forEach((i) => {
      const label = i.type.replace(/_/g, ' ');
      if (!counts[label]) {
        counts[label] = { count: 0, affected: 0 };
      }
      counts[label].count += 1;
      counts[label].affected += i.affectedPeopleCount;
    });

    return Object.entries(counts)
      .map(([name, val]) => ({
        name,
        incidents: val.count,
        affected: Math.round(val.affected / 100), // Scaled for multi-metric display
      }))
      .sort((a, b) => b.incidents - a.incidents);
  }, [incidents]);

  // 2. Emergency Requests grouped by Category & Urgency
  const requestsByCategoryData = useMemo(() => {
    const categoryMap: Record<string, { category: string; immediate: number; highPriority: number; standard: number }> = {};

    emergencyRequests.forEach((req) => {
      const cat = req.category.replace(/_/g, ' ');
      if (!categoryMap[cat]) {
        categoryMap[cat] = { category: cat, immediate: 0, highPriority: 0, standard: 0 };
      }

      if (req.urgency === 'CRITICAL') {
        categoryMap[cat].immediate += 1;
      } else if (req.urgency === 'HIGH') {
        categoryMap[cat].highPriority += 1;
      } else {
        categoryMap[cat].standard += 1;
      }
    });

    return Object.values(categoryMap).sort((a, b) => (b.immediate + b.highPriority) - (a.immediate + a.highPriority));
  }, [emergencyRequests]);

  // 3. Top Districts Shelter Capacity vs Current Occupancy
  const shelterDistrictData = useMemo(() => {
    const districtMap: Record<string, { district: string; capacity: number; occupancy: number; sheltersCount: number }> = {};

    shelters.forEach((s) => {
      const dist = s.location?.district || 'Other';
      if (!districtMap[dist]) {
        districtMap[dist] = { district: dist, capacity: 0, occupancy: 0, sheltersCount: 0 };
      }
      districtMap[dist].capacity += s.capacity;
      districtMap[dist].occupancy += s.currentOccupancy;
      districtMap[dist].sheltersCount += 1;
    });

    return Object.values(districtMap)
      .sort((a, b) => b.capacity - a.capacity)
      .slice(0, 8); // Top 8 districts
  }, [shelters]);

  // 4. Resource Stock Available vs Allocated Distribution
  const resourceCategoryData = useMemo(() => {
    const catMap: Record<string, { name: string; available: number; allocated: number; total: number }> = {};

    resources.forEach((r) => {
      const cat = r.category.replace(/_/g, ' ');
      if (!catMap[cat]) {
        catMap[cat] = { name: cat, available: 0, allocated: 0, total: 0 };
      }
      catMap[cat].available += r.availableQuantity;
      catMap[cat].allocated += r.allocatedQuantity;
      catMap[cat].total += r.totalQuantity;
    });

    return Object.values(catMap).sort((a, b) => b.total - a.total);
  }, [resources]);

  // 5. Incident Severity Share for PieChart
  const incidentSeverityShare = useMemo(() => {
    const sevMap: Record<string, number> = {
      CRITICAL: 0,
      HIGH: 0,
      MEDIUM: 0,
      LOW: 0,
    };
    incidents.forEach((i) => {
      sevMap[i.severity] = (sevMap[i.severity] || 0) + 1;
    });
    return [
      { name: 'Critical', value: sevMap.CRITICAL, color: '#dc2626' },
      { name: 'High', value: sevMap.HIGH, color: '#ea580c' },
      { name: 'Medium', value: sevMap.MEDIUM, color: '#d97706' },
      { name: 'Low', value: sevMap.LOW, color: '#059669' },
    ];
  }, [incidents]);

  // CSV Generation & Download Helper
  const downloadCSV = (filename: string, headers: string[], rows: (string | number)[][]) => {
    setDownloadingExport(filename);
    setTimeout(() => {
      const csvContent = [
        headers.join(','),
        ...rows.map((row) =>
          row
            .map((val) => {
              const str = String(val ?? '').replace(/"/g, '""');
              return `"${str}"`;
            })
            .join(',')
        ),
      ].join('\r\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `${filename}-${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setDownloadingExport(null);
    }, 300);
  };

  // Export Incidents CSV
  const handleExportIncidentsCSV = () => {
    const headers = [
      'Incident ID',
      'Title',
      'Disaster Type',
      'Severity',
      'Status',
      'Division',
      'District',
      'Upazila',
      'Affected People',
      'Displaced People',
      'Casualties',
      'Injured',
      'Priority Score',
      'Created Date',
    ];

    const rows = incidents.map((i) => [
      i.id,
      i.title,
      i.type,
      i.severity,
      i.status,
      i.location?.division || '',
      i.location?.district || '',
      i.location?.upazila || '',
      i.affectedPeopleCount,
      i.displacedCount,
      i.casualtiesCount || 0,
      i.injuredCount || 0,
      i.priorityScore?.toFixed(2) || '0.00',
      i.createdAt?.slice(0, 10) || '',
    ]);

    downloadCSV('reliefgrid-incidents-report', headers, rows);
  };

  // Export Emergency Requests CSV
  const handleExportRequestsCSV = () => {
    const headers = [
      'Request ID',
      'Requester Name',
      'Phone',
      'Category',
      'Urgency',
      'Severity',
      'Status',
      'District',
      'Upazila',
      'Affected Count',
      'Infants',
      'Elderly',
      'Pregnant Women',
      'Priority Score',
      'Allocations Count',
      'Created Date',
    ];

    const rows = emergencyRequests.map((r) => [
      r.id,
      r.requesterName,
      r.requesterPhone,
      r.category,
      r.urgency,
      r.severity,
      r.status,
      r.location?.district || '',
      r.location?.upazila || '',
      r.affectedPeopleCount,
      r.infantsCount || 0,
      r.elderlyCount || 0,
      r.pregnantWomenCount || 0,
      r.priorityScore?.toFixed(2) || '0.00',
      r.allocatedResourceIds?.length || 0,
      r.createdAt?.slice(0, 10) || '',
    ]);

    downloadCSV('reliefgrid-emergency-requests-report', headers, rows);
  };

  // Export Shelters CSV
  const handleExportSheltersCSV = () => {
    const headers = [
      'Shelter ID',
      'Shelter Name',
      'Type',
      'Status',
      'District',
      'Upazila',
      'Total Capacity',
      'Current Occupancy',
      'Available Beds',
      'Occupancy Rate %',
      'Manager Name',
      'Manager Phone',
      'Electricity',
      'Medical Post',
      'Water Supply',
    ];

    const rows: (string | number)[][] = shelters.map((s) => [
      s.id,
      s.name,
      s.type,
      s.status,
      s.location?.district || '',
      s.location?.upazila || '',
      s.capacity,
      s.currentOccupancy,
      s.availableSpace,
      s.capacity > 0 ? Math.round((s.currentOccupancy / s.capacity) * 100) : 0,
      s.managerName || '',
      s.managerPhone || '',
      s.facilities?.electricity ? 'YES' : 'NO',
      s.facilities?.medicalPost ? 'YES' : 'NO',
      s.facilities?.waterSupply ? 'YES' : 'NO',
    ]);

    downloadCSV('reliefgrid-shelters-report', headers, rows);
  };

  // Export Complete System Snapshot JSON
  const handleExportFullJSON = () => {
    setDownloadingExport('master-json');
    setTimeout(() => {
      const masterSnapshot = {
        platform: 'ReliefGrid Bangladesh Emergency Response',
        exportTimestamp: new Date().toISOString(),
        version: '1.0.0',
        summaryStatistics: stats,
        counts: {
          incidents: incidents.length,
          emergencyRequests: emergencyRequests.length,
          shelters: shelters.length,
          resources: resources.length,
          allocations: resourceAllocations.length,
        },
        incidents,
        emergencyRequests,
        shelters,
        resources,
        resourceAllocations,
      };

      const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
        JSON.stringify(masterSnapshot, null, 2)
      )}`;
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', jsonString);
      downloadAnchor.setAttribute(
        'download',
        `reliefgrid-master-snapshot-${new Date().toISOString().slice(0, 10)}.json`
      );
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      setDownloadingExport(null);
    }, 400);
  };

  return (
    <div className="space-y-6">
      {/* Header & Export Strip */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-emerald-100 text-emerald-800 rounded-lg">
              <BarChart3 className="w-5 h-5 text-emerald-700" />
            </span>
            <h1 className="text-2xl font-bold text-slate-900">National Relief Intelligence & Analytics</h1>
          </div>
          <p className="text-sm text-slate-600 mt-1">
            Aggregated operational indicators, disaster severity distribution, resource burn rates, and shelter capacity metrics.
          </p>
        </div>

        {/* Export Center Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleExportIncidentsCSV}
            disabled={downloadingExport !== null}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors shadow-sm disabled:opacity-50"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            Incidents CSV
          </button>
          <button
            onClick={handleExportRequestsCSV}
            disabled={downloadingExport !== null}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors shadow-sm disabled:opacity-50"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-blue-600" />
            Requests CSV
          </button>
          <button
            onClick={handleExportSheltersCSV}
            disabled={downloadingExport !== null}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors shadow-sm disabled:opacity-50"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-amber-600" />
            Shelters CSV
          </button>
          <button
            onClick={handleExportFullJSON}
            disabled={downloadingExport !== null}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors shadow-sm disabled:opacity-50"
          >
            <FileCode2 className="w-3.5 h-3.5 text-emerald-400" />
            Full Snapshot JSON
          </button>
        </div>
      </div>

      {/* KPI Cards Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Total Incidents</p>
          <p className="text-2xl font-black text-slate-900 mt-1">{stats.totalIncidents}</p>
          <div className="flex items-center justify-between text-xs mt-1.5">
            <span className="text-emerald-700 font-semibold">{stats.activeIncidents} Active</span>
            <span className="text-slate-400">
              {stats.totalIncidents > 0 ? Math.round((stats.activeIncidents / stats.totalIncidents) * 100) : 0}% Active
            </span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Affected Citizens</p>
          <p className="text-2xl font-black text-amber-700 mt-1">{formatNumber(stats.totalAffected)}</p>
          <div className="flex items-center justify-between text-xs mt-1.5">
            <span className="text-red-700 font-semibold">{formatNumber(stats.totalDisplaced)} Displaced</span>
            <span className="text-slate-400">In Field</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Shelter Utilization</p>
          <p className="text-2xl font-black text-emerald-700 mt-1">{stats.overallOccupancyRate}%</p>
          <div className="flex items-center justify-between text-xs mt-1.5">
            <span className="text-slate-600 font-medium">
              {formatNumber(stats.totalShelterOccupancy)} / {formatNumber(stats.totalShelterCapacity)}
            </span>
            <span className="text-emerald-700 font-semibold">Beds</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Relief Requests</p>
          <p className="text-2xl font-black text-blue-700 mt-1">{emergencyRequests.length}</p>
          <div className="flex items-center justify-between text-xs mt-1.5">
            <span className="text-red-700 font-semibold">{stats.criticalRequestsCount} Critical</span>
            <span className="text-slate-500">{stats.pendingRequestsCount} Pending</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm col-span-2 lg:col-span-1">
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Resource Stock</p>
          <p className="text-2xl font-black text-slate-900 mt-1">{stats.totalResourcesCount}</p>
          <div className="flex items-center justify-between text-xs mt-1.5">
            <span className="text-emerald-700 font-semibold">{stats.availableResourcesCount} Ready</span>
            <span className="text-slate-400">{resourceAllocations.length} Shipments</span>
          </div>
        </div>
      </div>

      {/* Chart Section 1: Disasters & Emergency Requests */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Incidents by Disaster Type */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Disaster Hotspots by Type</h3>
              <p className="text-xs text-slate-500 mt-0.5">Distribution of verified and active natural hazards</p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 bg-red-50 text-red-700 rounded-md border border-red-100">
              {incidents.length} Records
            </span>
          </div>

          <div className="h-[280px] w-full">
            {isMounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={incidentsByTypeData} margin={{ top: 10, right: 10, left: -20, bottom: 25 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: '#475569' }}
                    angle={-20}
                    textAnchor="end"
                    interval={0}
                  />
                  <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#ffffff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      color: '#0f172a',
                      fontSize: '12px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                    }}
                  />
                  <Bar dataKey="incidents" fill="#dc2626" radius={[4, 4, 0, 0]} name="Incidents Count" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">Loading chart...</div>
            )}
          </div>
        </div>

        {/* Chart 2: Emergency Requests Breakdown */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Relief Requests by Urgency Tier</h3>
              <p className="text-xs text-slate-500 mt-0.5">Immediate vs scheduled emergency assistance requirements</p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 bg-blue-50 text-blue-700 rounded-md border border-blue-100">
              {emergencyRequests.length} Demands
            </span>
          </div>

          <div className="h-[280px] w-full">
            {isMounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={requestsByCategoryData} margin={{ top: 10, right: 10, left: -20, bottom: 25 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis
                    dataKey="category"
                    tick={{ fontSize: 11, fill: '#475569' }}
                    angle={-15}
                    textAnchor="end"
                    interval={0}
                  />
                  <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#ffffff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      color: '#0f172a',
                      fontSize: '12px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Bar dataKey="immediate" stackId="a" fill="#ef4444" name="Immediate (0-2h)" />
                  <Bar dataKey="highPriority" stackId="a" fill="#f59e0b" name="Priority (6-24h)" />
                  <Bar dataKey="standard" stackId="a" fill="#10b981" radius={[4, 4, 0, 0]} name="Standard (48h)" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">Loading chart...</div>
            )}
          </div>
        </div>
      </div>

      {/* Chart Section 2: Shelter Capacities & Resource Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart 3: Shelter District Capacity vs Occupancy (2 columns) */}
        <div className="lg:col-span-2 bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Shelter Capacity vs Evacuee Influx by District</h3>
              <p className="text-xs text-slate-500 mt-0.5">Target capacity limits vs currently accommodated displaced persons</p>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="flex items-center gap-1 text-slate-600">
                <span className="w-2.5 h-2.5 rounded-sm bg-slate-400" /> Max Capacity
              </span>
              <span className="flex items-center gap-1 text-emerald-700 font-semibold">
                <span className="w-2.5 h-2.5 rounded-sm bg-emerald-600" /> Current Occupants
              </span>
            </div>
          </div>

          <div className="h-[300px] w-full">
            {isMounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={shelterDistrictData} margin={{ top: 10, right: 10, left: -10, bottom: 25 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis
                    dataKey="district"
                    tick={{ fontSize: 11, fill: '#475569' }}
                    angle={-15}
                    textAnchor="end"
                    interval={0}
                  />
                  <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#ffffff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      color: '#0f172a',
                      fontSize: '12px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                    }}
                  />
                  <Bar dataKey="capacity" fill="#cbd5e1" radius={[4, 4, 0, 0]} name="Total Capacity (Beds)" />
                  <Bar dataKey="occupancy" fill="#059669" radius={[4, 4, 0, 0]} name="Current Occupancy" />
                </ComposedChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">Loading chart...</div>
            )}
          </div>
        </div>

        {/* Chart 4: Incident Severity Breakdown (1 column) */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Disaster Severity Ratio</h3>
            <p className="text-xs text-slate-500 mt-0.5">Hazard severity tier classification</p>
          </div>

          <div className="h-[210px] w-full my-auto">
            {isMounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={incidentSeverityShare}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {incidentSeverityShare.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#ffffff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      color: '#0f172a',
                      fontSize: '12px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">Loading chart...</div>
            )}
          </div>

          {/* Custom Pie Legend */}
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-xs">
            {incidentSeverityShare.map((item) => (
              <div key={item.name} className="flex items-center justify-between p-1.5 rounded bg-slate-50">
                <span className="flex items-center gap-1.5 text-slate-700">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  {item.name}
                </span>
                <span className="font-bold text-slate-900">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Resource Inventory Breakdown Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-sm text-slate-900">National Relief Stockpile Inventory Status</h3>
            <p className="text-xs text-slate-500 mt-0.5">Warehoused stocks, field dispatches, and reserve availability</p>
          </div>
          <span className="text-xs font-semibold px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded">
            Zero Over-Allocation Guaranteed
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-100/80 text-slate-700 uppercase font-bold text-[11px] border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Resource Category</th>
                <th className="px-4 py-3 text-right">Total Acquired</th>
                <th className="px-4 py-3 text-right">Available in Hubs</th>
                <th className="px-4 py-3 text-right">Dispatched / Allocated</th>
                <th className="px-4 py-3">Deployment Ratio</th>
                <th className="px-4 py-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {resourceCategoryData.map((res) => {
                const ratio = res.total > 0 ? Math.round((res.allocated / res.total) * 100) : 0;
                return (
                  <tr key={res.name} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 font-semibold text-slate-900 flex items-center gap-2">
                      <Package className="w-4 h-4 text-emerald-600 shrink-0" />
                      {res.name}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-semibold">{formatNumber(res.total)}</td>
                    <td className="px-4 py-3 text-right font-mono font-bold text-emerald-700">
                      {formatNumber(res.available)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-amber-700">{formatNumber(res.allocated)}</td>
                    <td className="px-4 py-3 w-44">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-slate-100 h-2 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${ratio > 80 ? 'bg-red-600' : ratio > 50 ? 'bg-amber-500' : 'bg-emerald-600'}`}
                            style={{ width: `${ratio}%` }}
                          />
                        </div>
                        <span className="font-mono text-[10px] text-slate-500 w-8">{ratio}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          res.available > 0
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {res.available > 0 ? 'Stocked' : 'Exhausted'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
