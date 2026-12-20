'use client';

import React, { useState, useEffect, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { useReliefStore } from '@/store/reliefStore';
import { Incident, Shelter, SeverityLevel, ShelterStatus } from '@/lib/types';
import {
  MapPin,
  Layers,
  Filter,
  Search,
  AlertTriangle,
  Home,
  Users,
  Compass,
  CheckCircle2,
  ChevronRight,
  RefreshCw,
  PhoneCall,
  Info,
} from 'lucide-react';
import Link from 'next/link';
import { formatNumber } from '@/lib/format';

// Dynamically import the Leaflet map with SSR disabled to protect against window/DOM SSR errors
const ReliefMap = dynamic(() => import('@/components/map/ReliefMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full min-h-[560px] rounded-xl bg-slate-900/5 animate-pulse flex flex-col items-center justify-center p-6 text-slate-500 border border-slate-200">
      <Compass className="w-12 h-12 text-emerald-600 animate-spin mb-3" />
      <p className="font-semibold text-slate-700">Loading Bangladesh GIS Satellite Map...</p>
      <p className="text-xs text-slate-500 mt-1">Initializing Leaflet vector tiles and incident coordinates</p>
    </div>
  ),
});

export default function OperationsMapPage() {
  const { incidents, shelters, stats } = useReliefStore();

  // Filter and view states
  const [showIncidents, setShowIncidents] = useState<boolean>(true);
  const [showShelters, setShowShelters] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('ALL');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('ALL');
  const [selectedShelterStatus, setSelectedShelterStatus] = useState<string>('ALL');
  const [activeTab, setActiveTab] = useState<'incidents' | 'shelters'>('incidents');
  const [selectedLocation, setSelectedLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Available districts from current dataset
  const districts = useMemo(() => {
    const set = new Set<string>();
    incidents.forEach((i) => i.location?.district && set.add(i.location.district));
    shelters.forEach((s) => s.location?.district && set.add(s.location.district));
    return Array.from(set).sort();
  }, [incidents, shelters]);

  // Filtered incidents
  const filteredIncidents = useMemo(() => {
    return incidents.filter((incident) => {
      if (selectedDistrict !== 'ALL' && incident.location?.district !== selectedDistrict) {
        return false;
      }
      if (selectedSeverity !== 'ALL' && incident.severity !== selectedSeverity) {
        return false;
      }
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesTitle = incident.title.toLowerCase().includes(query);
        const matchesDistrict = incident.location?.district?.toLowerCase().includes(query);
        const matchesUpazila = incident.location?.upazila?.toLowerCase().includes(query);
        const matchesType = incident.type.toLowerCase().includes(query);
        if (!matchesTitle && !matchesDistrict && !matchesUpazila && !matchesType) {
          return false;
        }
      }
      return true;
    });
  }, [incidents, selectedDistrict, selectedSeverity, searchQuery]);

  // Filtered shelters
  const filteredShelters = useMemo(() => {
    return shelters.filter((shelter) => {
      if (selectedDistrict !== 'ALL' && shelter.location?.district !== selectedDistrict) {
        return false;
      }
      if (selectedShelterStatus !== 'ALL' && shelter.status !== selectedShelterStatus) {
        return false;
      }
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesName = shelter.name.toLowerCase().includes(query);
        const matchesDistrict = shelter.location?.district?.toLowerCase().includes(query);
        const matchesUpazila = shelter.location?.upazila?.toLowerCase().includes(query);
        if (!matchesName && !matchesDistrict && !matchesUpazila) {
          return false;
        }
      }
      return true;
    });
  }, [shelters, selectedDistrict, selectedShelterStatus, searchQuery]);

  // Handle marker focus
  const handleMarkerSelect = (item: Incident | Shelter, type: 'incident' | 'shelter') => {
    if (item.location?.latitude && item.location?.longitude) {
      setSelectedLocation({
        lat: item.location.latitude,
        lng: item.location.longitude,
      });
      setActiveTab(type === 'incident' ? 'incidents' : 'shelters');
    }
  };

  const criticalIncidentsCount = useMemo(
    () => incidents.filter((i) => i.severity === 'CRITICAL' && i.status !== 'RESOLVED').length,
    [incidents]
  );

  const availableShelterSpaces = useMemo(
    () => shelters.reduce((acc, s) => acc + (s.availableSpace || 0), 0),
    [shelters]
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-emerald-100 text-emerald-800 rounded-lg">
              <Compass className="w-5 h-5 text-emerald-700" />
            </span>
            <h1 className="text-2xl font-bold text-slate-900">Tactical Ground GIS Map</h1>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-800 animate-pulse">
              Live Satellite Feed
            </span>
          </div>
          <p className="text-sm text-slate-600 mt-1">
            Real-time geospatial visualization of disaster hotspots, severity vectors, and safe-haven shelter capacities across Bangladesh.
          </p>
        </div>

        {/* Quick Action Reset */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setSelectedDistrict('ALL');
              setSelectedSeverity('ALL');
              setSelectedShelterStatus('ALL');
              setSearchQuery('');
              setSelectedLocation({ lat: 23.8103, lng: 90.4125 });
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors shadow-sm"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Reset View
          </button>
        </div>
      </div>

      {/* KPI Stats Ribbon */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Active Hotspots</p>
            <p className="text-2xl font-black text-slate-900 mt-0.5">{stats.activeIncidents}</p>
            <p className="text-[11px] text-red-600 font-semibold mt-0.5">{criticalIncidentsCount} Critical Escalations</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-red-50 text-red-600 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Safe Havens</p>
            <p className="text-2xl font-black text-slate-900 mt-0.5">{stats.totalShelters}</p>
            <p className="text-[11px] text-emerald-600 font-semibold mt-0.5">
              {stats.overallOccupancyRate}% Total Capacity Used
            </p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <Home className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Available Beds</p>
            <p className="text-2xl font-black text-emerald-700 mt-0.5">{formatNumber(availableShelterSpaces)}</p>
            <p className="text-[11px] text-slate-500 font-medium mt-0.5">Across {shelters.length} Facilities</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Displaced People</p>
            <p className="text-2xl font-black text-amber-700 mt-0.5">{formatNumber(stats.totalDisplaced)}</p>
            <p className="text-[11px] text-slate-500 font-medium mt-0.5">{formatNumber(stats.totalAffected)} Total Affected</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Map Control Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Layer toggles */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-600 flex items-center gap-1.5 uppercase tracking-wide">
              <Layers className="w-4 h-4 text-slate-500" /> Layers:
            </span>
            <button
              onClick={() => setShowIncidents(!showIncidents)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                showIncidents
                  ? 'bg-red-50 text-red-800 border-red-300 shadow-xs'
                  : 'bg-slate-100 text-slate-500 border-slate-200'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${showIncidents ? 'bg-red-600' : 'bg-slate-400'}`} />
              Incidents ({filteredIncidents.length})
            </button>
            <button
              onClick={() => setShowShelters(!showShelters)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                showShelters
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300 shadow-xs'
                  : 'bg-slate-100 text-slate-500 border-slate-200'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${showShelters ? 'bg-emerald-600' : 'bg-slate-400'}`} />
              Shelters ({filteredShelters.length})
            </button>
          </div>

          {/* Quick Legend */}
          <div className="hidden lg:flex items-center gap-4 text-xs text-slate-600">
            <span className="text-slate-400 font-medium">Legend:</span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-red-600 inline-block" /> Critical
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-orange-500 inline-block" /> High
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" /> Medium
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-600 inline-block" /> Open Shelter
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-sm bg-red-600 inline-block" /> Shelter Full
            </span>
          </div>
        </div>

        {/* Filter Inputs Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 pt-2 border-t border-slate-100">
          {/* Search Box */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search title, district, upazila..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50 focus:bg-white text-slate-800"
            />
          </div>

          {/* District Select */}
          <div>
            <select
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50 focus:bg-white text-slate-800 font-medium"
            >
              <option value="ALL">All Districts ({districts.length})</option>
              {districts.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          {/* Severity Select */}
          <div>
            <select
              value={selectedSeverity}
              onChange={(e) => setSelectedSeverity(e.target.value)}
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50 focus:bg-white text-slate-800 font-medium"
            >
              <option value="ALL">All Severity Levels</option>
              <option value="CRITICAL">Critical Only</option>
              <option value="HIGH">High Severity</option>
              <option value="MEDIUM">Medium Severity</option>
              <option value="LOW">Low Severity</option>
            </select>
          </div>

          {/* Shelter Status Select */}
          <div>
            <select
              value={selectedShelterStatus}
              onChange={(e) => setSelectedShelterStatus(e.target.value)}
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50 focus:bg-white text-slate-800 font-medium"
            >
              <option value="ALL">All Shelter Statuses</option>
              <option value="OPEN">Open (Available Beds)</option>
              <option value="NEAR_CAPACITY">Near Capacity (&gt;80%)</option>
              <option value="FULL">At Maximum Capacity (100%)</option>
              <option value="CLOSED">Closed Facilities</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Map + Directory Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Interactive GIS Map (3 columns on large screens) */}
        <div className="lg:col-span-3 h-[620px] min-h-[500px] w-full bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden relative">
          {mounted ? (
            <ReliefMap
              incidents={filteredIncidents}
              shelters={filteredShelters}
              showIncidents={showIncidents}
              showShelters={showShelters}
              selectedLocation={selectedLocation}
              onMarkerClick={handleMarkerSelect}
            />
          ) : (
            <div className="w-full h-full min-h-[520px] rounded-xl bg-slate-900/5 animate-pulse flex flex-col items-center justify-center p-6 text-slate-500">
              <Compass className="w-12 h-12 text-emerald-600 animate-spin mb-3" />
              <p className="font-semibold text-slate-700">Loading Bangladesh GIS Satellite Map...</p>
              <p className="text-xs text-slate-500 mt-1">
                Initializing Leaflet vector tiles and incident coordinates
              </p>
            </div>
          )}
        </div>

        {/* Tactical Marker Navigator (1 column) */}
        <div className="h-[620px] bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-slate-200 bg-slate-50/70 p-1">
            <button
              onClick={() => setActiveTab('incidents')}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
                activeTab === 'incidents'
                  ? 'bg-white text-red-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5 text-red-600" />
              Incidents ({filteredIncidents.length})
            </button>
            <button
              onClick={() => setActiveTab('shelters')}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
                activeTab === 'shelters'
                  ? 'bg-white text-emerald-800 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Home className="w-3.5 h-3.5 text-emerald-600" />
              Shelters ({filteredShelters.length})
            </button>
          </div>

          {/* List Scroll Area */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 p-2 space-y-1">
            {activeTab === 'incidents' ? (
              filteredIncidents.length === 0 ? (
                <div className="p-6 text-center text-slate-500 text-xs">
                  <Info className="w-6 h-6 mx-auto mb-2 text-slate-400" />
                  No incidents match the active filters.
                </div>
              ) : (
                filteredIncidents.map((incident) => {
                  const isCritical = incident.severity === 'CRITICAL';
                  return (
                    <div
                      key={`list-inc-${incident.id}`}
                      onClick={() => handleMarkerSelect(incident, 'incident')}
                      className="p-2.5 rounded-lg hover:bg-slate-50 cursor-pointer transition-colors border border-transparent hover:border-slate-200 group"
                    >
                      <div className="flex items-start justify-between gap-1.5 mb-1">
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase ${
                            isCritical
                              ? 'bg-red-100 text-red-800'
                              : incident.severity === 'HIGH'
                              ? 'bg-orange-100 text-orange-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {incident.severity}
                        </span>
                        <span className="text-[10px] font-semibold text-slate-500">
                          Priority: {incident.priorityScore?.toFixed(1) || '0.0'}
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-slate-800 line-clamp-1 group-hover:text-emerald-700">
                        {incident.title}
                      </h4>
                      <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                        <span>
                          {incident.location.upazila ? `${incident.location.upazila}, ` : ''}
                          {incident.location.district}
                        </span>
                      </p>
                      <div className="flex items-center justify-between text-[11px] text-slate-600 mt-2 pt-1 border-t border-slate-100">
                        <span>{formatNumber(incident.affectedPeopleCount)} affected</span>
                        <span className="text-emerald-600 font-semibold flex items-center group-hover:translate-x-0.5 transition-transform">
                          Focus Map <ChevronRight className="w-3 h-3 ml-0.5" />
                        </span>
                      </div>
                    </div>
                  );
                })
              )
            ) : filteredShelters.length === 0 ? (
              <div className="p-6 text-center text-slate-500 text-xs">
                <Info className="w-6 h-6 mx-auto mb-2 text-slate-400" />
                No shelters match the active filters.
              </div>
            ) : (
              filteredShelters.map((shelter) => {
                const occupancyRate =
                  shelter.capacity > 0
                    ? Math.round((shelter.currentOccupancy / shelter.capacity) * 100)
                    : 0;
                return (
                  <div
                    key={`list-sh-${shelter.id}`}
                    onClick={() => handleMarkerSelect(shelter, 'shelter')}
                    className="p-2.5 rounded-lg hover:bg-slate-50 cursor-pointer transition-colors border border-transparent hover:border-slate-200 group"
                  >
                    <div className="flex items-start justify-between gap-1.5 mb-1">
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase ${
                          shelter.status === 'OPEN'
                            ? 'bg-emerald-100 text-emerald-800'
                            : shelter.status === 'NEAR_CAPACITY'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {shelter.status.replace('_', ' ')}
                      </span>
                      <span className="text-[10px] font-semibold text-slate-600">{occupancyRate}% full</span>
                    </div>
                    <h4 className="text-xs font-bold text-slate-800 line-clamp-1 group-hover:text-emerald-700">
                      {shelter.name}
                    </h4>
                    <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                      <span>
                        {shelter.location.upazila ? `${shelter.location.upazila}, ` : ''}
                        {shelter.location.district}
                      </span>
                    </p>
                    <div className="flex items-center justify-between text-[11px] text-slate-600 mt-2 pt-1 border-t border-slate-100">
                      <span className="font-medium text-emerald-700">
                        {shelter.availableSpace} spaces available
                      </span>
                      <span className="text-emerald-600 font-semibold flex items-center group-hover:translate-x-0.5 transition-transform">
                        Focus Map <ChevronRight className="w-3 h-3 ml-0.5" />
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Quick Helplines Box */}
          <div className="p-3 bg-slate-50 text-slate-900 border-t border-slate-200">
            <div className="flex items-center justify-between text-[11px] text-slate-600 font-semibold mb-1">
              <span className="flex items-center gap-1 text-red-600">
                <PhoneCall className="w-3.5 h-3.5" /> Emergency Helplines
              </span>
              <span>24/7 Operations</span>
            </div>
            <div className="grid grid-cols-3 gap-1 text-center font-mono font-bold text-xs">
              <div className="bg-white border border-slate-200 p-1 rounded text-slate-900">
                <span className="block text-[9px] text-slate-500 font-sans">National</span>
                999
              </div>
              <div className="bg-white border border-slate-200 p-1 rounded text-slate-900">
                <span className="block text-[9px] text-slate-500 font-sans">Disaster</span>
                1090
              </div>
              <div className="bg-white border border-slate-200 p-1 rounded text-slate-900">
                <span className="block text-[9px] text-slate-500 font-sans">MoDMR</span>
                16109
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
