'use client';

import React, { useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import Link from 'next/link';
import { Incident, Shelter, SeverityLevel, ShelterStatus } from '@/lib/types';
import { AlertTriangle, Home, Users, ArrowUpRight, Phone, ShieldCheck, MapPin } from 'lucide-react';
import { formatNumber } from '@/lib/format';

interface ReliefMapProps {
  incidents: Incident[];
  shelters: Shelter[];
  showIncidents: boolean;
  showShelters: boolean;
  selectedLocation?: { lat: number; lng: number } | null;
  onMarkerClick?: (item: Incident | Shelter, type: 'incident' | 'shelter') => void;
}

// Map center flying controller
function MapFlyController({ target }: { target?: { lat: number; lng: number } | null }) {
  const map = useMap();

  useEffect(() => {
    if (target && target.lat && target.lng) {
      map.flyTo([target.lat, target.lng], 12, {
        animate: true,
        duration: 1.2,
      });
    }
  }, [target, map]);

  return null;
}

// Generate custom SVG DivIcon for Incidents
function createIncidentIcon(severity: SeverityLevel) {
  let bgColor = '#059669'; // Emerald
  let borderColor = '#047857';
  let pulseHtml = '';

  if (severity === 'CRITICAL') {
    bgColor = '#dc2626'; // Red
    borderColor = '#991b1b';
    pulseHtml = '<span class="absolute -top-1 -right-1 flex h-3.5 w-3.5"><span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span><span class="relative inline-flex rounded-full h-3.5 w-3.5 bg-red-600"></span></span>';
  } else if (severity === 'HIGH') {
    bgColor = '#ea580c'; // Orange
    borderColor = '#c2410c';
  } else if (severity === 'MEDIUM') {
    bgColor = '#d97706'; // Amber
    borderColor = '#b45309';
  }

  const html = `
    <div class="relative flex items-center justify-center cursor-pointer group">
      ${pulseHtml}
      <div style="background-color: ${bgColor}; border: 2px solid #ffffff; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.3);" class="w-8 h-8 rounded-full flex items-center justify-center text-white transition-transform group-hover:scale-125">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/>
          <line x1="12" y1="9" x2="12" y2="13"/>
          <line x1="12" y1="17" x2="12.01" y2="17"/>
        </svg>
      </div>
      <div style="border-top-color: ${borderColor};" class="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-0 h-0 border-x-4 border-x-transparent border-t-[6px]"></div>
    </div>
  `;

  return L.divIcon({
    html,
    className: 'custom-leaflet-marker',
    iconSize: [32, 36],
    iconAnchor: [16, 36],
    popupAnchor: [0, -36],
  });
}

// Generate custom SVG DivIcon for Shelters
function createShelterIcon(status: ShelterStatus) {
  let bgColor = '#059669'; // Emerald (Open)
  let borderColor = '#047857';

  if (status === 'FULL') {
    bgColor = '#dc2626'; // Red
    borderColor = '#991b1b';
  } else if (status === 'NEAR_CAPACITY') {
    bgColor = '#d97706'; // Amber
    borderColor = '#b45309';
  } else if (status === 'CLOSED') {
    bgColor = '#64748b'; // Slate
    borderColor = '#475569';
  }

  const html = `
    <div class="relative flex items-center justify-center cursor-pointer group">
      <div style="background-color: ${bgColor}; border: 2px solid #ffffff; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.3);" class="w-8 h-8 rounded-lg flex items-center justify-center text-white transition-transform group-hover:scale-125">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
          <polyline points="9 22 9 12 15 12 15 22"/>
        </svg>
      </div>
      <div style="border-top-color: ${borderColor};" class="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-0 h-0 border-x-4 border-x-transparent border-t-[6px]"></div>
    </div>
  `;

  return L.divIcon({
    html,
    className: 'custom-leaflet-marker',
    iconSize: [32, 36],
    iconAnchor: [16, 36],
    popupAnchor: [0, -36],
  });
}

export default function ReliefMap({
  incidents,
  shelters,
  showIncidents,
  showShelters,
  selectedLocation,
  onMarkerClick,
}: ReliefMapProps) {
  // Precompute icons for performance
  const incidentIcons = useMemo(
    () => ({
      CRITICAL: createIncidentIcon('CRITICAL'),
      HIGH: createIncidentIcon('HIGH'),
      MEDIUM: createIncidentIcon('MEDIUM'),
      LOW: createIncidentIcon('LOW'),
    }),
    []
  );

  const shelterIcons = useMemo(
    () => ({
      OPEN: createShelterIcon('OPEN'),
      NEAR_CAPACITY: createShelterIcon('NEAR_CAPACITY'),
      FULL: createShelterIcon('FULL'),
      CLOSED: createShelterIcon('CLOSED'),
    }),
    []
  );

  // Geographic center of Bangladesh
  const bangladeshCenter: [number, number] = [23.8103, 90.4125];

  return (
    <div className="relative w-full h-full min-h-[500px] rounded-xl overflow-hidden shadow-inner border border-slate-200">
      <MapContainer
        center={bangladeshCenter}
        zoom={7}
        minZoom={6}
        maxZoom={18}
        scrollWheelZoom={true}
        className="w-full h-full z-0"
        style={{ height: '100%', width: '100%', minHeight: '520px' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapFlyController target={selectedLocation} />

        {/* Incident Markers */}
        {showIncidents &&
          incidents.map((incident) => {
            const lat = incident.location?.latitude;
            const lng = incident.location?.longitude;
            if (!lat || !lng) return null;

            const icon = incidentIcons[incident.severity] || incidentIcons.MEDIUM;

            return (
              <Marker
                key={`incident-${incident.id}`}
                position={[lat, lng]}
                icon={icon}
                eventHandlers={{
                  click: () => onMarkerClick?.(incident, 'incident'),
                }}
              >
                <Popup className="relief-map-popup">
                  <div className="p-3 max-w-[280px] text-slate-800 font-sans">
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span
                        className={`text-xs font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                          incident.severity === 'CRITICAL'
                            ? 'bg-red-100 text-red-800 border border-red-200'
                            : incident.severity === 'HIGH'
                            ? 'bg-orange-100 text-orange-800 border border-orange-200'
                            : incident.severity === 'MEDIUM'
                            ? 'bg-amber-100 text-amber-800 border border-amber-200'
                            : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        }`}
                      >
                        {incident.severity}
                      </span>
                      <span className="text-xs font-semibold text-slate-500 uppercase">
                        {incident.type.replace('_', ' ')}
                      </span>
                    </div>

                    <h4 className="font-bold text-sm text-slate-900 leading-snug line-clamp-2 mb-1">
                      {incident.title}
                    </h4>

                    <p className="text-xs text-slate-600 flex items-center gap-1 mb-2">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>
                        {incident.location.upazila ? `${incident.location.upazila}, ` : ''}
                        {incident.location.district}
                      </span>
                    </p>

                    <div className="grid grid-cols-2 gap-1.5 py-1.5 my-1.5 border-y border-slate-100 text-xs">
                      <div>
                        <span className="text-slate-400 block text-[10px]">Affected</span>
                        <span className="font-bold text-slate-800">
                          {formatNumber(incident.affectedPeopleCount)}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">Displaced</span>
                        <span className="font-bold text-amber-700">
                          {formatNumber(incident.displacedCount)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-2 pt-1">
                      <span className="text-[11px] font-medium text-slate-500">
                        Priority: <strong className="text-red-700">{incident.priorityScore?.toFixed(1) || 'N/A'}</strong>
                      </span>
                      <Link
                        href={`/incidents/${incident.id}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 hover:underline"
                      >
                        Details <ArrowUpRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                </Popup>
              </Marker>
            );
          })}

        {/* Shelter Markers */}
        {showShelters &&
          shelters.map((shelter) => {
            const lat = shelter.location?.latitude;
            const lng = shelter.location?.longitude;
            if (!lat || !lng) return null;

            const icon = shelterIcons[shelter.status] || shelterIcons.OPEN;
            const occupancyRate =
              shelter.capacity > 0
                ? Math.round((shelter.currentOccupancy / shelter.capacity) * 100)
                : 0;

            return (
              <Marker
                key={`shelter-${shelter.id}`}
                position={[lat, lng]}
                icon={icon}
                eventHandlers={{
                  click: () => onMarkerClick?.(shelter, 'shelter'),
                }}
              >
                <Popup className="relief-map-popup">
                  <div className="p-3 max-w-[280px] text-slate-800 font-sans">
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span
                        className={`text-xs font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                          shelter.status === 'OPEN'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                            : shelter.status === 'NEAR_CAPACITY'
                            ? 'bg-amber-100 text-amber-800 border border-amber-200'
                            : shelter.status === 'FULL'
                            ? 'bg-red-100 text-red-800 border border-red-200'
                            : 'bg-slate-100 text-slate-800 border border-slate-200'
                        }`}
                      >
                        {shelter.status.replace('_', ' ')}
                      </span>
                      <span className="text-xs font-semibold text-slate-500">
                        {shelter.type.replace('_', ' ')}
                      </span>
                    </div>

                    <h4 className="font-bold text-sm text-slate-900 leading-snug line-clamp-2 mb-1">
                      {shelter.name}
                    </h4>

                    <p className="text-xs text-slate-600 flex items-center gap-1 mb-2">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>
                        {shelter.location.upazila ? `${shelter.location.upazila}, ` : ''}
                        {shelter.location.district}
                      </span>
                    </p>

                    {/* Capacity Progress Bar */}
                    <div className="my-2 bg-slate-50 p-2 rounded border border-slate-100">
                      <div className="flex justify-between text-xs mb-1 font-semibold">
                        <span>Capacity Occupied</span>
                        <span
                          className={
                            occupancyRate >= 95
                              ? 'text-red-700'
                              : occupancyRate >= 80
                              ? 'text-amber-700'
                              : 'text-emerald-700'
                          }
                        >
                          {shelter.currentOccupancy} / {shelter.capacity} ({occupancyRate}%)
                        </span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                        <div
                          className={`h-full transition-all duration-300 ${
                            occupancyRate >= 95
                              ? 'bg-red-600'
                              : occupancyRate >= 80
                              ? 'bg-amber-500'
                              : 'bg-emerald-600'
                          }`}
                          style={{ width: `${Math.min(100, occupancyRate)}%` }}
                        />
                      </div>
                      <div className="flex justify-between items-center mt-1 text-[11px] text-slate-500">
                        <span>Available Space:</span>
                        <span className="font-bold text-slate-800">{shelter.availableSpace} beds</span>
                      </div>
                    </div>

                    {/* Manager Phone */}
                    {shelter.managerPhone && (
                      <p className="text-xs text-slate-600 flex items-center gap-1 mb-2">
                        <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="font-mono">{shelter.managerPhone}</span>
                      </p>
                    )}

                    <div className="flex items-center justify-between mt-2 pt-1 border-t border-slate-100">
                      <span className="text-[11px] font-medium text-slate-500">
                        Mgr: {shelter.managerName || 'On-duty Lead'}
                      </span>
                      <Link
                        href="/shelters"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 hover:underline"
                      >
                        Shelter Roster <ArrowUpRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                </Popup>
              </Marker>
            );
          })}
      </MapContainer>
    </div>
  );
}
