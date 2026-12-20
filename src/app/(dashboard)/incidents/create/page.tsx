'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  ArrowLeft,
  MapPin,
  Camera,
  CheckCircle2,
  Users,
  Compass,
  FileText,
  Radio,
  Sparkles,
} from 'lucide-react';
import { useReliefStore } from '@/store/reliefStore';
import { DisasterType, SeverityLevel, LocationInfo } from '@/lib/types';

const BANGLADESH_DIVISIONS: Record<string, string[]> = {
  Sylhet: ['Sylhet', 'Sunamganj', 'Moulvibazar', 'Habiganj'],
  Chittagong: ['Chittagong', 'Feni', 'Noakhali', 'Cox\'s Bazar', 'Bandarban', 'Rangamati', 'Khagrachhari'],
  Rangpur: ['Kurigram', 'Gaibandha', 'Rangpur', 'Lalmonirhat', 'Nilphamari'],
  Khulna: ['Khulna', 'Satkhira', 'Bagerhat', 'Jessore'],
  Barisal: ['Barisal', 'Bhola', 'Patuakhali', 'Barguna', 'Pirojpur'],
  Rajshahi: ['Sirajganj', 'Bogra', 'Pabna', 'Rajshahi'],
  Mymensingh: ['Netrokona', 'Mymensingh', 'Jamalpur', 'Sherpur'],
  Dhaka: ['Dhaka', 'Tangail', 'Manikganj', 'Faridpur', 'Munshiganj'],
};

const HOTSPOT_GPS_PRESETS: { name: string; lat: number; lng: number; district: string; div: string }[] = [
  { name: 'Sunamganj Haor Basin', lat: 25.0715, lng: 91.3992, district: 'Sunamganj', div: 'Sylhet' },
  { name: 'Surma River Gowainghat', lat: 24.8949, lng: 91.8687, district: 'Sylhet', div: 'Sylhet' },
  { name: 'Muhuri Embankment Feni', lat: 23.0159, lng: 91.3976, district: 'Feni', div: 'Chittagong' },
  { name: 'Jamuna Basin Kurigram', lat: 25.8072, lng: 89.6295, district: 'Kurigram', div: 'Rangpur' },
  { name: 'Sundarbans Coast Satkhira', lat: 22.7185, lng: 89.0705, district: 'Satkhira', div: 'Khulna' },
  { name: 'Char Fasson Meghna Coast', lat: 22.6859, lng: 90.6481, district: 'Bhola', div: 'Barisal' },
];

const SAMPLE_PHOTO_PRESETS = [
  {
    name: 'Floodwater Ingress',
    url: 'https://images.unsplash.com/photo-1547683905-f686c993aae5?w=600&auto=format&fit=crop&q=80',
  },
  {
    name: 'River Embankment Seepage',
    url: 'https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&auto=format&fit=crop&q=80',
  },
  {
    name: 'Submerged Settlement',
    url: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop&q=80',
  },
];

export default function CreateIncidentPage() {
  const router = useRouter();
  const { createIncident, currentUser } = useReliefStore();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<DisasterType>('FLASH_FLOOD');
  const [severity, setSeverity] = useState<SeverityLevel>('HIGH');
  const [division, setDivision] = useState('Sylhet');
  const [district, setDistrict] = useState('Sunamganj');
  const [upazila, setUpazila] = useState('Tahirpur');
  const [address, setAddress] = useState('Ward 4, Near Union Parishad Ghat');
  const [latitude, setLatitude] = useState(25.0715);
  const [longitude, setLongitude] = useState(91.3992);

  // Population metrics
  const [affectedCount, setAffectedCount] = useState(2500);
  const [displacedCount, setDisplacedCount] = useState(850);
  const [casualties, setCasualties] = useState(0);
  const [injured, setInjured] = useState(12);
  const [waterLevelMeters, setWaterLevelMeters] = useState(1.8);

  // Photo / Image attachment
  const [imageUrl, setImageUrl] = useState(SAMPLE_PHOTO_PRESETS[0].url);
  const [reporterPhone, setReporterPhone] = useState(currentUser.phone || '+8801711223344');

  const [errors, setErrors] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Apply GPS Preset
  const handleApplyPreset = (preset: (typeof HOTSPOT_GPS_PRESETS)[0]) => {
    setLatitude(preset.lat);
    setLongitude(preset.lng);
    setDivision(preset.div);
    setDistrict(preset.district);
  };

  const handleDivisionChange = (div: string) => {
    setDivision(div);
    const districts = BANGLADESH_DIVISIONS[div] || [];
    if (districts.length > 0) {
      setDistrict(districts[0]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: string[] = [];

    if (title.trim().length < 5) {
      newErrors.push('Incident Title must be at least 5 characters long.');
    }
    if (description.trim().length < 15) {
      newErrors.push('Please provide a detailed situation description (at least 15 characters).');
    }
    if (affectedCount <= 0) {
      newErrors.push('Affected population count must be greater than zero.');
    }
    if (displacedCount > affectedCount) {
      newErrors.push('Displaced count cannot exceed the total affected population.');
    }
    if (latitude < 20 || latitude > 27 || longitude < 88 || longitude > 93) {
      newErrors.push('GPS Coordinates must fall within the sovereign territory of Bangladesh (Lat: 20-27°N, Lng: 88-93°E).');
    }

    if (newErrors.length > 0) {
      setErrors(newErrors);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setIsSubmitting(true);
    setErrors([]);

    const locationInfo: LocationInfo = {
      division,
      district,
      upazila,
      address,
      latitude,
      longitude,
    };

    const newIncident = createIncident({
      title: title.trim(),
      description: description.trim(),
      type,
      severity,
      location: locationInfo,
      affectedPeopleCount: affectedCount,
      displacedCount,
      casualtiesCount: casualties,
      injuredCount: injured,
      reporterPhone,
      waterLevelMeters,
      tags: [type.toLowerCase(), district.toLowerCase(), upazila.toLowerCase()],
    });

    setTimeout(() => {
      setIsSubmitting(false);
      router.push(`/incidents/${newIncident.id}`);
    }, 400);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Back button & Title */}
      <div className="flex items-center justify-between">
        <Link
          href="/incidents"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Incidents Register
        </Link>

        <span className="text-[11px] font-mono text-red-700 bg-red-50 border border-red-200 px-2.5 py-0.5 rounded-full">
          Field Dispatch Triage Active
        </span>
      </div>

      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="mb-6 pb-4 border-b border-slate-200">
          <div className="flex items-center gap-2 mb-1">
            <AlertTriangle className="w-5 h-5 text-red-600 animate-pulse" />
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              Report Emergency Disaster Incident
            </h1>
          </div>
          <p className="text-xs text-slate-600">
            Submit a real-time disaster event for priority calculation, inter-agency notification, and rescue flotilla allocation.
          </p>
        </div>

        {/* Validation Errors Box */}
        {errors.length > 0 && (
          <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 space-y-1 text-xs text-red-700">
            <div className="font-bold flex items-center gap-1.5 text-red-800">
              <AlertTriangle className="w-4 h-4" /> Please resolve the following validation issues:
            </div>
            <ul className="list-disc list-inside space-y-0.5 pl-2">
              {errors.map((err, idx) => (
                <li key={idx}>{err}</li>
              ))}
            </ul>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Section 1: Incident Identity & Categorization */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider font-mono text-slate-700 flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-red-600" /> 1. Incident Overview & Severity
            </h3>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Incident Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Surma River Flash Flood Inundation - Tahirpur"
                className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-red-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Disaster Type *
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as DisasterType)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-red-500"
                >
                  <option value="FLASH_FLOOD">Flash Flood (Mountain Runoff)</option>
                  <option value="FLOOD">Monsoon River Inundation</option>
                  <option value="CYCLONE">Severe Cyclonic Storm</option>
                  <option value="STORM_SURGE">Coastal Tidal Storm Surge</option>
                  <option value="LANDSLIDE">Hill Collapse / Landslide</option>
                  <option value="RIVER_EROSION">Riverbank Erosion & Slumping</option>
                  <option value="WATERLOGGING">Urban Waterlogging</option>
                  <option value="FIRE">Disaster Fire Outbreak</option>
                  <option value="OTHER">Other Climate Event</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Severity Level *
                </label>
                <select
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value as SeverityLevel)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-red-500 font-bold"
                >
                  <option value="CRITICAL" className="text-red-700">CRITICAL (Mass displacement, imminent casualties)</option>
                  <option value="HIGH" className="text-orange-700">HIGH (Major inundation, road severance)</option>
                  <option value="MEDIUM" className="text-amber-700">MEDIUM (Local submergence, crops damaged)</option>
                  <option value="LOW" className="text-emerald-700">LOW (Early warning, localized seepage)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Detailed Situation Description *
              </label>
              <textarea
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe current water levels, access roads cut off, vulnerable population trapped on roofs, or immediate medical aid required..."
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-red-500"
              />
            </div>
          </div>

          {/* Section 2: Geographic Location & GPS */}
          <div className="space-y-4 pt-4 border-t border-slate-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider font-mono text-slate-700 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-red-600" /> 2. Location & Coordinates (Bangladesh)
              </h3>

              {/* Hotspot Presets */}
              <div className="flex items-center gap-1.5 text-xs text-slate-600">
                <span className="text-[11px]">Quick GPS Preset:</span>
                <select
                  onChange={(e) => {
                    const preset = HOTSPOT_GPS_PRESETS[Number(e.target.value)];
                    if (preset) handleApplyPreset(preset);
                  }}
                  className="px-2 py-1 bg-white border border-slate-300 rounded-lg text-xs text-red-700 font-mono"
                >
                  {HOTSPOT_GPS_PRESETS.map((p, idx) => (
                    <option key={p.name} value={idx}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Division</label>
                <select
                  value={division}
                  onChange={(e) => handleDivisionChange(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-red-500"
                >
                  {Object.keys(BANGLADESH_DIVISIONS).map((div) => (
                    <option key={div} value={div}>
                      {div} Division
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">District</label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-red-500"
                >
                  {(BANGLADESH_DIVISIONS[division] || []).map((dst) => (
                    <option key={dst} value={dst}>
                      {dst} District
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Upazila</label>
                <input
                  type="text"
                  required
                  value={upazila}
                  onChange={(e) => setUpazila(e.target.value)}
                  placeholder="e.g. Tahirpur / Companiganj"
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-red-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-1">
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Detailed Address / Landmark
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Ward 2, Near Embankment Ghat"
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Latitude (°N) *
                </label>
                <input
                  type="number"
                  step="0.0001"
                  required
                  value={latitude}
                  onChange={(e) => setLatitude(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 font-mono focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Longitude (°E) *
                </label>
                <input
                  type="number"
                  step="0.0001"
                  required
                  value={longitude}
                  onChange={(e) => setLongitude(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 font-mono focus:outline-none focus:border-red-500"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Affected Population & Metrics */}
          <div className="space-y-4 pt-4 border-t border-slate-200">
            <h3 className="text-xs font-bold uppercase tracking-wider font-mono text-slate-700 flex items-center gap-1.5">
              <Users className="w-4 h-4 text-amber-600" /> 3. Population Impact & Water Level
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Affected People *
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={affectedCount}
                  onChange={(e) => setAffectedCount(parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 font-mono focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Displaced People *
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  value={displacedCount}
                  onChange={(e) => setDisplacedCount(parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 font-mono focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Casualties
                </label>
                <input
                  type="number"
                  min={0}
                  value={casualties}
                  onChange={(e) => setCasualties(parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 font-mono focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Injured
                </label>
                <input
                  type="number"
                  min={0}
                  value={injured}
                  onChange={(e) => setInjured(parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 font-mono focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Water Level (m)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min={0}
                  value={waterLevelMeters}
                  onChange={(e) => setWaterLevelMeters(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 font-mono focus:outline-none focus:border-red-500"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Photo / Imagery Attachment Preview */}
          <div className="space-y-4 pt-4 border-t border-slate-200">
            <h3 className="text-xs font-bold uppercase tracking-wider font-mono text-slate-700 flex items-center gap-1.5">
              <Camera className="w-4 h-4 text-purple-600" /> 4. Field Imagery & Visual Verification
            </h3>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Image Attachment URL / Drone Photo
              </label>
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-red-500"
              />
            </div>

            {/* Quick Presets */}
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-slate-600">Presets:</span>
              {SAMPLE_PHOTO_PRESETS.map((p) => (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => setImageUrl(p.url)}
                  className={`px-2 py-1 rounded-lg text-[10px] font-mono border transition-all ${
                    imageUrl === p.url
                      ? 'bg-red-50 text-red-700 border-red-300'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:text-slate-900'
                  }`}
                >
                  {p.name}
                </button>
              ))}
            </div>

            {/* Live Image Preview */}
            {imageUrl && (
              <div className="relative w-full h-44 rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imageUrl}
                  alt="Incident Visual Evidence"
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded text-[10px] font-mono bg-slate-900/80 text-white backdrop-blur-sm">
                  Field Evidence Attachment Preview
                </div>
              </div>
            )}
          </div>

          {/* Section 5: Reporter Contact & Submittal */}
          <div className="space-y-4 pt-4 border-t border-slate-200">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Reported By (Current Operator)
                </label>
                <input
                  type="text"
                  disabled
                  value={currentUser.name}
                  className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-xl text-xs text-slate-500 font-semibold cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Emergency Callback Mobile (+880)
                </label>
                <input
                  type="tel"
                  required
                  value={reporterPhone}
                  onChange={(e) => setReporterPhone(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 font-mono focus:outline-none focus:border-red-500"
                />
              </div>
            </div>

            <div className="pt-4 flex flex-col sm:flex-row items-center justify-end gap-3">
              <Link
                href="/incidents"
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs font-semibold bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-center transition-colors"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-700 text-white shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>Registering Incident & Calculating Priority...</>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    Submit Incident to National Command
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
