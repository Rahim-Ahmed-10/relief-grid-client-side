'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Compass } from 'lucide-react';
import { Incident, Shelter, SeverityLevel, ShelterStatus } from '@/lib/types';
import { formatNumber } from '@/lib/format';

interface ReliefMapProps {
  incidents: Incident[];
  shelters: Shelter[];
  showIncidents: boolean;
  showShelters: boolean;
  selectedLocation?: { lat: number; lng: number } | null;
  onMarkerClick?: (item: Incident | Shelter, type: 'incident' | 'shelter') => void;
}

type LeafletDivElement = HTMLDivElement & { _leaflet_id?: number };

function escapeHtml(value: string | undefined | null): string {
  if (!value) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isValidCoord(lat: unknown, lng: unknown): lat is number {
  return (
    typeof lat === 'number' &&
    typeof lng === 'number' &&
    !Number.isNaN(lat) &&
    !Number.isNaN(lng)
  );
}

// Generate custom SVG DivIcon for Incidents
function createIncidentIcon(severity: SeverityLevel): L.DivIcon {
  let bgColor = '#059669'; // Emerald
  let borderColor = '#047857';
  let pulseHtml = '';

  if (severity === 'CRITICAL') {
    bgColor = '#dc2626'; // Red
    borderColor = '#991b1b';
    pulseHtml =
      '<span class="absolute -top-1 -right-1 flex h-3.5 w-3.5"><span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span><span class="relative inline-flex rounded-full h-3.5 w-3.5 bg-red-600"></span></span>';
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
      <div style="background-color: ${bgColor}; border: 2px solid #ffffff; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.25);" class="w-8 h-8 rounded-full flex items-center justify-center text-white transition-transform group-hover:scale-125">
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
function createShelterIcon(status: ShelterStatus): L.DivIcon {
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
      <div style="background-color: ${bgColor}; border: 2px solid #ffffff; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.25);" class="w-8 h-8 rounded-lg flex items-center justify-center text-white transition-transform group-hover:scale-125">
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

function buildIncidentPopupHtml(incident: Incident): string {
  const badgeClasses =
    incident.severity === 'CRITICAL'
      ? 'bg-red-100 text-red-800 border border-red-200'
      : incident.severity === 'HIGH'
      ? 'bg-orange-100 text-orange-800 border border-orange-200'
      : incident.severity === 'MEDIUM'
      ? 'bg-amber-100 text-amber-800 border border-amber-200'
      : 'bg-emerald-100 text-emerald-800 border border-emerald-200';

  const locationText = `${incident.location?.upazila ? `${escapeHtml(incident.location.upazila)}, ` : ''}${escapeHtml(incident.location?.district)}`;
  const priorityText =
    typeof incident.priorityScore === 'number' ? incident.priorityScore.toFixed(1) : 'N/A';

  return `
    <div class="p-2 max-w-[270px] bg-white text-slate-800 font-sans">
      <div class="flex items-center justify-between gap-2 mb-1.5">
        <span class="text-xs font-bold px-2 py-0.5 rounded uppercase tracking-wider ${badgeClasses}">
          ${escapeHtml(incident.severity)}
        </span>
        <span class="text-xs font-semibold text-slate-500 uppercase">
          ${escapeHtml(incident.type.replace(/_/g, ' '))}
        </span>
      </div>
      <h4 class="font-bold text-sm text-slate-900 leading-snug mb-1">
        ${escapeHtml(incident.title)}
      </h4>
      <p class="text-xs text-slate-600 mb-2">
        ${locationText}
      </p>
      <div class="grid grid-cols-2 gap-1.5 py-1.5 my-1.5 border-y border-slate-100 text-xs">
        <div>
          <span class="text-slate-500 block text-[10px]">Affected</span>
          <span class="font-bold text-slate-900">${escapeHtml(formatNumber(incident.affectedPeopleCount))}</span>
        </div>
        <div>
          <span class="text-slate-500 block text-[10px]">Displaced</span>
          <span class="font-bold text-amber-700">${escapeHtml(formatNumber(incident.displacedCount))}</span>
        </div>
      </div>
      <div class="flex items-center justify-between mt-2 pt-1">
        <span class="text-[11px] font-medium text-slate-600">
          Priority: <strong class="text-red-700">${escapeHtml(priorityText)}</strong>
        </span>
        <a
          href="/incidents/${encodeURIComponent(incident.id)}"
          data-map-nav="true"
          class="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 hover:underline"
        >
          Details &rarr;
        </a>
      </div>
    </div>
  `;
}

function buildShelterPopupHtml(shelter: Shelter): string {
  const occupancyRate =
    shelter.capacity > 0
      ? Math.round((shelter.currentOccupancy / shelter.capacity) * 100)
      : 0;

  const statusClasses =
    shelter.status === 'OPEN'
      ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
      : shelter.status === 'NEAR_CAPACITY'
      ? 'bg-amber-100 text-amber-800 border border-amber-200'
      : shelter.status === 'FULL'
      ? 'bg-red-100 text-red-800 border border-red-200'
      : 'bg-slate-100 text-slate-800 border border-slate-200';

  const rateTextColor =
    occupancyRate >= 95
      ? 'text-red-700'
      : occupancyRate >= 80
      ? 'text-amber-700'
      : 'text-emerald-700';

  const barColor =
    occupancyRate >= 95
      ? 'bg-red-600'
      : occupancyRate >= 80
      ? 'bg-amber-500'
      : 'bg-emerald-600';

  const locationText = `${shelter.location?.upazila ? `${escapeHtml(shelter.location.upazila)}, ` : ''}${escapeHtml(shelter.location?.district)}`;

  return `
    <div class="p-2 max-w-[270px] bg-white text-slate-800 font-sans">
      <div class="flex items-center justify-between gap-2 mb-1.5">
        <span class="text-xs font-bold px-2 py-0.5 rounded uppercase tracking-wider ${statusClasses}">
          ${escapeHtml(shelter.status.replace(/_/g, ' '))}
        </span>
        <span class="text-xs font-semibold text-slate-500">
          ${escapeHtml(shelter.type.replace(/_/g, ' '))}
        </span>
      </div>
      <h4 class="font-bold text-sm text-slate-900 leading-snug mb-1">
        ${escapeHtml(shelter.name)}
      </h4>
      <p class="text-xs text-slate-600 mb-2">
        ${locationText}
      </p>
      <div class="my-2 bg-slate-50 p-2 rounded border border-slate-200/80">
        <div class="flex justify-between text-xs mb-1 font-semibold text-slate-700">
          <span>Capacity Occupied</span>
          <span class="${rateTextColor}">
            ${shelter.currentOccupancy} / ${shelter.capacity} (${occupancyRate}%)
          </span>
        </div>
        <div class="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
          <div class="h-full ${barColor}" style="width: ${Math.min(100, occupancyRate)}%"></div>
        </div>
        <div class="flex justify-between items-center mt-1 text-[11px] text-slate-600">
          <span>Available Space:</span>
          <span class="font-bold text-slate-900">${shelter.availableSpace} beds</span>
        </div>
      </div>
      ${
        shelter.managerPhone
          ? `<p class="text-xs text-slate-600 mb-2 font-mono">${escapeHtml(shelter.managerPhone)}</p>`
          : ''
      }
      <div class="flex items-center justify-between mt-2 pt-1 border-t border-slate-100">
        <span class="text-[11px] font-medium text-slate-600">
          Mgr: ${escapeHtml(shelter.managerName || 'On-duty Lead')}
        </span>
        <a
          href="/shelters"
          data-map-nav="true"
          class="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 hover:underline"
        >
          Shelter Roster &rarr;
        </a>
      </div>
    </div>
  `;
}

export default function ReliefMap({
  incidents,
  shelters,
  showIncidents,
  showShelters,
  selectedLocation,
  onMarkerClick,
}: ReliefMapProps) {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  const containerRef = useRef<LeafletDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const incidentLayerRef = useRef<L.LayerGroup | null>(null);
  const shelterLayerRef = useRef<L.LayerGroup | null>(null);
  const onMarkerClickRef = useRef(onMarkerClick);
  const routerRef = useRef(router);

  useEffect(() => {
    onMarkerClickRef.current = onMarkerClick;
  }, [onMarkerClick]);

  useEffect(() => {
    routerRef.current = router;
  }, [router]);

  // Client-only mount guard
  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  // Precompute Leaflet DivIcons on the client
  const incidentIcons = useMemo(() => {
    if (!mounted) return null;
    return {
      CRITICAL: createIncidentIcon('CRITICAL'),
      HIGH: createIncidentIcon('HIGH'),
      MEDIUM: createIncidentIcon('MEDIUM'),
      LOW: createIncidentIcon('LOW'),
    };
  }, [mounted]);

  const shelterIcons = useMemo(() => {
    if (!mounted) return null;
    return {
      OPEN: createShelterIcon('OPEN'),
      NEAR_CAPACITY: createShelterIcon('NEAR_CAPACITY'),
      FULL: createShelterIcon('FULL'),
      CLOSED: createShelterIcon('CLOSED'),
    };
  }, [mounted]);

  // Initialize Leaflet map once on client mount with full cleanup
  useEffect(() => {
    if (!mounted) return;
    const container = containerRef.current;
    if (!container || !container.isConnected) return;

    if (mapRef.current) {
      try {
        mapRef.current.remove();
      } catch {
        // Ignore stale instance cleanup errors
      }
      mapRef.current = null;
    }
    if (container._leaflet_id !== undefined) {
      delete container._leaflet_id;
    }
    container.innerHTML = '';

    const map = L.map(container, {
      center: [23.8103, 90.4125],
      zoom: 7,
      minZoom: 6,
      maxZoom: 18,
      scrollWheelZoom: true,
    });

    // Free OpenStreetMap tiles (no API key required)
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    const incidentLayer = L.layerGroup().addTo(map);
    const shelterLayer = L.layerGroup().addTo(map);

    mapRef.current = map;
    incidentLayerRef.current = incidentLayer;
    shelterLayerRef.current = shelterLayer;

    const handlePopupLinkClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest('a[data-map-nav="true"]') as HTMLAnchorElement | null;
      if (anchor) {
        const href = anchor.getAttribute('href');
        if (href) {
          event.preventDefault();
          routerRef.current.push(href);
        }
      }
    };
    container.addEventListener('click', handlePopupLinkClick);

    const resizeObserver = new ResizeObserver(() => {
      if (mapRef.current && container.isConnected) {
        mapRef.current.invalidateSize();
      }
    });
    resizeObserver.observe(container);

    const resizeTimer = window.setTimeout(() => {
      if (mapRef.current && container.isConnected) {
        mapRef.current.invalidateSize();
      }
    }, 120);

    return () => {
      window.clearTimeout(resizeTimer);
      resizeObserver.disconnect();
      container.removeEventListener('click', handlePopupLinkClick);
      incidentLayerRef.current = null;
      shelterLayerRef.current = null;
      if (mapRef.current) {
        try {
          mapRef.current.remove();
        } catch {
          // Ignore already removed container
        }
        mapRef.current = null;
      }
      if (container._leaflet_id !== undefined) {
        delete container._leaflet_id;
      }
      container.innerHTML = '';
    };
  }, [mounted]);

  // Synchronize Incident and Shelter markers whenever filters or data update
  useEffect(() => {
    const map = mapRef.current;
    const incidentLayer = incidentLayerRef.current;
    const shelterLayer = shelterLayerRef.current;

    if (!mounted || !map || !incidentLayer || !shelterLayer || !incidentIcons || !shelterIcons) {
      return;
    }

    incidentLayer.clearLayers();
    shelterLayer.clearLayers();

    if (showIncidents) {
      for (const incident of incidents) {
        const lat = incident.location?.latitude;
        const lng = incident.location?.longitude;
        if (!isValidCoord(lat, lng)) continue;

        const icon = incidentIcons[incident.severity] || incidentIcons.MEDIUM;
        const marker = L.marker([lat, lng], { icon });

        marker.bindPopup(buildIncidentPopupHtml(incident), {
          maxWidth: 300,
          className: 'relief-map-popup',
        });

        marker.on('click', () => {
          onMarkerClickRef.current?.(incident, 'incident');
        });

        marker.addTo(incidentLayer);
      }
    }

    if (showShelters) {
      for (const shelter of shelters) {
        const lat = shelter.location?.latitude;
        const lng = shelter.location?.longitude;
        if (!isValidCoord(lat, lng)) continue;

        const icon = shelterIcons[shelter.status] || shelterIcons.OPEN;
        const marker = L.marker([lat, lng], { icon });

        marker.bindPopup(buildShelterPopupHtml(shelter), {
          maxWidth: 300,
          className: 'relief-map-popup',
        });

        marker.on('click', () => {
          onMarkerClickRef.current?.(shelter, 'shelter');
        });

        marker.addTo(shelterLayer);
      }
    }
  }, [mounted, incidents, shelters, showIncidents, showShelters, incidentIcons, shelterIcons]);

  // Fly to selected marker coordinates safely
  useEffect(() => {
    const map = mapRef.current;
    if (
      !mounted ||
      !map ||
      !selectedLocation ||
      !isValidCoord(selectedLocation.lat, selectedLocation.lng)
    ) {
      return;
    }

    const container = map.getContainer();
    if (!container || !container.isConnected) return;

    try {
      map.flyTo([selectedLocation.lat, selectedLocation.lng], 12, {
        animate: true,
        duration: 1.2,
      });
    } catch {
      // Ignore transition interruption if map unmounts mid-flight
    }
  }, [mounted, selectedLocation]);

  if (!mounted) {
    return (
      <div className="w-full h-full min-h-[500px] rounded-xl bg-slate-100 animate-pulse flex flex-col items-center justify-center p-6 text-slate-600 border border-slate-200">
        <Compass className="w-12 h-12 text-emerald-600 animate-spin mb-3" />
        <p className="font-semibold text-slate-800">Loading Bangladesh GIS Map...</p>
        <p className="text-xs text-slate-500 mt-1">
          Initializing Leaflet map tiles and incident coordinates
        </p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full min-h-[500px] rounded-xl overflow-hidden bg-slate-50 shadow-sm border border-slate-200">
      <div
        ref={containerRef}
        className="w-full h-full min-h-[520px] z-0"
        style={{ height: '100%', width: '100%', minHeight: '520px' }}
      />
    </div>
  );
}