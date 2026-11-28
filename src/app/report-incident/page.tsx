'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  MapPin,
  Waves,
  Compass,
  Flame,
  Phone,
  User,
  Users,
  Shield,
  Send,
  CheckCircle2,
  ArrowRight,
  RefreshCw,
  PhoneCall,
  Info,
  Loader2,
  Layers,
} from 'lucide-react';
import { useReliefStore } from '@/store/reliefStore';
import { DisasterType, SeverityLevel } from '@/lib/types';

const DISTRICT_COORDINATES: Record<string, [number, number]> = {
  Sylhet: [24.8949, 91.8687],
  Sunamganj: [25.0658, 91.4073],
  Feni: [23.0159, 91.3976],
  Noakhali: [22.8696, 91.0993],
  Kurigram: [25.8054, 89.6362],
  Gaibandha: [25.3288, 89.543],
  Satkhira: [22.7185, 89.0705],
  Khulna: [22.8456, 89.5403],
  Bhola: [22.6859, 90.6481],
  "Cox's Bazar": [21.4272, 92.0058],
  Sirajganj: [24.4534, 89.7008],
  Netrokona: [24.8835, 90.7277],
  Dhaka: [23.8103, 90.4125],
  Chittagong: [22.3569, 91.7832],
  Barisal: [22.701, 90.3535],
};

const DISASTER_OPTIONS: { type: DisasterType; label: string; icon: typeof Waves }[] = [
  { type: 'FLASH_FLOOD', label: 'Flash Flood / Surge Inundation', icon: Waves },
  { type: 'FLOOD', label: 'River Basin Flooding', icon: Waves },
  { type: 'CYCLONE', label: 'Severe Cyclone & Gale Winds', icon: Compass },
  { type: 'STORM_SURGE', label: 'Coastal Storm Surge', icon: Waves },
  { type: 'WATERLOGGING', label: 'Urban & Agricultural Waterlogging', icon: Waves },
  { type: 'LANDSLIDE', label: 'Hilly Area Landslide / Mudflow', icon: AlertTriangle },
  { type: 'FIRE', label: 'Urban / Camp Fire Hazard', icon: Flame },
];

export default function ReportIncidentPage() {
  const { createIncident } = useReliefStore();

  const [title, setTitle] = useState('');
  const [disasterType, setDisasterType] = useState<DisasterType>('FLASH_FLOOD');
  const [district, setDistrict] = useState('Sylhet');
  const [upazila, setUpazila] = useState('');
  const [severity, setSeverity] = useState<SeverityLevel>('HIGH');
  const [affectedPeople, setAffectedPeople] = useState('500');
  const [displacedPeople, setDisplacedPeople] = useState('150');
  const [waterLevelMeters, setWaterLevelMeters] = useState('1.5');
  const [description, setDescription] = useState('');
  const [reporterName, setReporterName] = useState('');
  const [reporterPhone, setReporterPhone] = useState('+8801');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedIncident, setSubmittedIncident] = useState<{ id: string; title: string; district: string } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!title.trim() || !description.trim() || !upazila.trim()) {
      setErrorMsg('Please complete all required fields (Incident Title, Upazila/Location, and Description).');
      return;
    }

    setIsSubmitting(true);

    const coords = DISTRICT_COORDINATES[district] || [24.8949, 91.8687];
    const affectedCount = Math.max(1, parseInt(affectedPeople, 10) || 100);
    const displacedCount = Math.max(0, parseInt(displacedPeople, 10) || 0);

    try {
      // 1. Instantly register in reactive ReliefGrid client store
      const newIncident = createIncident({
        title: title.trim(),
        description: description.trim(),
        type: disasterType,
        severity,
        location: {
          division: 'Sylhet',
          district,
          upazila: upazila.trim(),
          address: `${upazila.trim()}, ${district} District`,
          latitude: coords[0],
          longitude: coords[1],
        },
        affectedPeopleCount: affectedCount,
        displacedCount: displacedCount,
        reporterPhone: reporterPhone.trim(),
        waterLevelMeters: parseFloat(waterLevelMeters) || undefined,
        tags: [disasterType.toLowerCase(), district.toLowerCase(), 'public-report'],
      });

      // 2. Persist to Express backend MongoDB if reachable
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
        await fetch(`${apiUrl}/incidents`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: title.trim(),
            description: description.trim(),
            district,
            location: `${upazila.trim()}, ${district}`,
            severity: severity.toLowerCase(),
            status: 'active',
            affectedPeople: affectedCount,
            reportedAt: new Date().toISOString(),
          }),
        });
      } catch (backendErr) {
        console.warn('Backend server sync deferred (local store updated):', backendErr);
      }

      setSubmittedIncident({
        id: newIncident.id,
        title: newIncident.title,
        district,
      });
      setIsSubmitting(false);
    } catch (err) {
      console.error('Incident report submission error:', err);
      setErrorMsg('Failed to report incident. Please verify your inputs and try again.');
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setTitle('');
    setUpazila('');
    setDescription('');
    setReporterName('');
    setReporterPhone('+8801');
    setSubmittedIncident(null);
    setErrorMsg(null);
  };

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 bg-slate-950 text-slate-100">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header Breadcrumb & Title */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Link href="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-red-400 font-semibold font-mono">Report Emergency Incident</span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
            <div>
              <div className="flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
                </span>
                <span className="text-xs uppercase font-mono font-bold tracking-wider text-red-400">
                  Rapid Citizen & Volunteer Incident Triage
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-1">
                Report a Disaster Incident
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl">
                Immediately broadcast critical flood levels, embankment breaches, or cyclone damage into
                Bangladesh&apos;s National Crisis Command grid.
              </p>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
              <a
                href="tel:999"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-red-700 hover:bg-red-600 text-white shadow-sm transition-colors"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                <span>Life Emergency: Call 999</span>
              </a>
            </div>
          </div>
        </div>

        {/* Success Feedback Card */}
        {submittedIncident ? (
          <div className="p-6 sm:p-8 rounded-2xl bg-slate-900 border border-emerald-500/40 shadow-2xl space-y-6 animate-fadeIn">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center flex-shrink-0 text-emerald-400">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div className="space-y-1 flex-1">
                <span className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider">
                  Incident Broadcast Confirmed
                </span>
                <h2 className="text-xl font-bold text-white tracking-tight">
                  {submittedIncident.title}
                </h2>
                <p className="text-xs text-slate-300">
                  Incident ID: <span className="font-mono text-emerald-300 font-semibold">{submittedIncident.id}</span> •
                  Location: <span className="text-white font-medium">{submittedIncident.district} District</span>
                </p>
                <p className="text-xs text-slate-400 pt-2 leading-relaxed">
                  Your incident report has been registered into the operational dispatch store. Nearby responders,
                  local emergency flotillas, and district coordinators are being notified.
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 flex flex-wrap gap-3">
              <Link
                href="/map"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-500 text-white shadow-md shadow-red-950/40 transition-all hover:scale-[1.02]"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>View on Live Incident Map</span>
              </Link>
              <button
                onClick={resetForm}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Report Another Incident</span>
              </button>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white transition-colors ml-auto"
              >
                <span>Go to Operations Center</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ) : (
          /* Main Incident Form */
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl backdrop-blur-md space-y-6">
            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-red-950/60 border border-red-500/50 text-red-200 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Incident Title */}
              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1.5 uppercase font-mono tracking-wider">
                  Incident Headline / Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Rapid River Surging & Flash Flooding across Tahirpur Haor Basin"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-all font-sans"
                />
              </div>

              {/* Disaster Type & Severity */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-200 mb-1.5 uppercase font-mono tracking-wider">
                    Disaster Classification <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={disasterType}
                    onChange={(e) => setDisasterType(e.target.value as DisasterType)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
                  >
                    {DISASTER_OPTIONS.map((opt) => (
                      <option key={opt.type} value={opt.type}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-200 mb-1.5 uppercase font-mono tracking-wider">
                    Severity / Danger Level <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value as SeverityLevel)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
                  >
                    <option value="CRITICAL">CRITICAL (Immediate Life Threat / Flooding / Embankment Collapse)</option>
                    <option value="HIGH">HIGH (Severe Inundation / Communities Cut Off)</option>
                    <option value="MEDIUM">MEDIUM (Rising Water / Partial Disruption)</option>
                    <option value="LOW">LOW (Localized Advisory / Watch Area)</option>
                  </select>
                </div>
              </div>

              {/* Geographic Coordinates: District & Upazila */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-200 mb-1.5 uppercase font-mono tracking-wider">
                    Target District <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
                  >
                    {Object.keys(DISTRICT_COORDINATES).map((d) => (
                      <option key={d} value={d}>
                        {d} District
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-200 mb-1.5 uppercase font-mono tracking-wider">
                    Upazila / Union / Village <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      required
                      value={upazila}
                      onChange={(e) => setUpazila(e.target.value)}
                      placeholder="e.g. Tahirpur Upazila, Badaghat Union"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 font-sans"
                    />
                  </div>
                </div>
              </div>

              {/* Impact Metrics: Affected People & Displaced Count */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Est. Affected People
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                      <Users className="w-4 h-4" />
                    </div>
                    <input
                      type="number"
                      min="1"
                      value={affectedPeople}
                      onChange={(e) => setAffectedPeople(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Est. Displaced People
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={displacedPeople}
                    onChange={(e) => setDisplacedPeople(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Water Inundation Depth (Meters)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={waterLevelMeters}
                    onChange={(e) => setWaterLevelMeters(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white font-mono"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1.5 uppercase font-mono tracking-wider">
                  Incident Situation & Ground Reality <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={4}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Provide precise details: water level trend, damaged roads or culverts, stranded families, medical emergencies, livestock risks..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 leading-relaxed font-sans"
                />
              </div>

              {/* Reporter Contact */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-800">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Your Full Name / Unit
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                      <User className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      value={reporterName}
                      onChange={(e) => setReporterName(e.target.value)}
                      placeholder="e.g. Kabir Hossain (Local Volunteer)"
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Emergency Contact Phone (+880)
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                      <Phone className="w-4 h-4" />
                    </div>
                    <input
                      type="tel"
                      value={reporterPhone}
                      onChange={(e) => setReporterPhone(e.target.value)}
                      placeholder="+8801712345678"
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 px-4 rounded-xl text-xs font-bold uppercase tracking-wider font-mono bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-950/60 transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>Broadcasting Incident to Emergency Command...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Submit & Broadcast Emergency Incident</span>
                  </>
                )}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
