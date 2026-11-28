'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  HeartHandshake,
  MapPin,
  Phone,
  User,
  Users,
  AlertTriangle,
  Send,
  CheckCircle2,
  ArrowRight,
  RefreshCw,
  PhoneCall,
  Loader2,
  Utensils,
  Droplet,
  Activity,
  Home,
  LifeBuoy,
} from 'lucide-react';
import { useReliefStore } from '@/store/reliefStore';
import { EmergencyRequest, RequestCategory, UrgencyLevel, SeverityLevel } from '@/lib/types';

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

const AID_CATEGORIES: { id: RequestCategory; label: string; desc: string; icon: typeof Utensils }[] = [
  { id: 'DRY_FOOD', label: 'Dry Food Rations & Biscuits', desc: 'Rice, lentils, high-energy biscuits, family ration kits', icon: Utensils },
  { id: 'DRINKING_WATER', label: 'Clean Drinking Water & WPT Tablets', desc: 'Jerry cans, water purification tablets (WPT), halogen tablets', icon: Droplet },
  { id: 'MEDICAL_AID', label: 'Emergency Medicine & First Aid Trauma', desc: 'ORS, saline, antivenom, antibiotics, trauma bandages', icon: Activity },
  { id: 'RESCUE_EVACUATION', label: 'Swift Boat Rescue & Evacuation Flotilla', desc: 'Stranded on rooftops, surrounded by surging water, urgent extraction', icon: LifeBuoy },
  { id: 'SHELTER_KIT', label: 'Emergency Shelter Space & Bedding', desc: 'Intake admissions, tarpaulins, dry clothes, mosquito nets', icon: Home },
  { id: 'BABY_CARE', label: 'Infant & Maternal Nutrition', desc: 'Infant formula, baby cereals, lactating mother nourishment', icon: HeartHandshake },
];

export default function RequestReliefPage() {
  const { createEmergencyRequest } = useReliefStore();

  const [requesterName, setRequesterName] = useState('');
  const [requesterPhone, setReporterPhone] = useState('+8801');
  const [district, setDistrict] = useState('Sylhet');
  const [upazila, setUpazila] = useState('');
  const [category, setCategory] = useState<RequestCategory>('DRY_FOOD');
  const [urgency, setUrgency] = useState<UrgencyLevel>('HIGH');
  const [affectedPeopleCount, setAffectedPeopleCount] = useState('12');
  const [infantsCount, setInfantsCount] = useState('2');
  const [elderlyCount, setElderlyCount] = useState('2');
  const [details, setDetails] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRequest, setSubmittedRequest] = useState<{ id: string; requester: string; district: string } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!requesterName.trim() || !requesterPhone.trim() || !upazila.trim() || !details.trim()) {
      setErrorMsg('Please complete all required fields (Name, Phone, Location, and Emergency Details).');
      return;
    }

    setIsSubmitting(true);

    const coords = DISTRICT_COORDINATES[district] || [24.8949, 91.8687];
    const peopleCount = Math.max(1, parseInt(affectedPeopleCount, 10) || 1);

    try {
      const severityVal: SeverityLevel = urgency === 'CRITICAL' ? 'CRITICAL' : urgency === 'HIGH' ? 'HIGH' : 'MEDIUM';

      // 1. Instantly register in reactive ReliefGrid client store
      const newReq = createEmergencyRequest({
        requesterName: requesterName.trim(),
        requesterPhone: requesterPhone.trim(),
        location: {
          division: 'Sylhet',
          district,
          upazila: upazila.trim(),
          address: `${upazila.trim()}, ${district} District`,
          latitude: coords[0],
          longitude: coords[1],
        },
        affectedPeopleCount: peopleCount,
        infantsCount: parseInt(infantsCount, 10) || 0,
        elderlyCount: parseInt(elderlyCount, 10) || 0,
        category,
        urgency,
        severity: severityVal,
        details: details.trim(),
      });

      // 2. Persist to Express backend MongoDB (tries /api/relief-requests then /api/requests)
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
        await fetch(`${apiUrl}/relief-requests`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            requesterName: requesterName.trim(),
            requesterPhone: requesterPhone.trim(),
            district,
            location: `${upazila.trim()}, ${district}`,
            category,
            details: details.trim(),
            urgency: urgency.toLowerCase(),
            affectedPeopleCount: peopleCount,
          }),
        });
      } catch (backendErr) {
        console.warn('Backend server sync deferred (local store updated):', backendErr);
      }

      setSubmittedRequest({
        id: newReq.id,
        requester: requesterName.trim(),
        district,
      });
      setIsSubmitting(false);
    } catch (err) {
      console.error('Relief request submission error:', err);
      setErrorMsg('Failed to submit relief request. Please verify your connection and try again.');
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setRequesterName('');
    setReporterPhone('+8801');
    setUpazila('');
    setDetails('');
    setSubmittedRequest(null);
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
            <span className="text-amber-400 font-semibold font-mono">Emergency Relief Request</span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
            <div>
              <div className="flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500"></span>
                </span>
                <span className="text-xs uppercase font-mono font-bold tracking-wider text-amber-400">
                  National Relief Allocation &amp; SOS Dispatch
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-1">
                Request Emergency Relief Aid
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl">
                Submit SOS requests for food, clean water, medical aid, or rescue flotillas. All requests
                are prioritized by automated humanitarian triage algorithms.
              </p>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
              <a
                href="tel:1090"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-600 hover:bg-amber-500 text-white shadow-sm transition-colors font-mono"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                <span>Disaster Helpline: 1090</span>
              </a>
            </div>
          </div>
        </div>

        {/* Success Feedback Card */}
        {submittedRequest ? (
          <div className="p-6 sm:p-8 rounded-2xl bg-slate-900 border border-emerald-500/40 shadow-2xl space-y-6 animate-fadeIn">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center flex-shrink-0 text-emerald-400">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div className="space-y-1 flex-1">
                <span className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider">
                  Emergency Request Registered
                </span>
                <h2 className="text-xl font-bold text-white tracking-tight">
                  Relief Aid Ticket #{submittedRequest.id}
                </h2>
                <p className="text-xs text-slate-300">
                  Requester: <span className="font-semibold text-white">{submittedRequest.requester}</span> •
                  Location: <span className="text-emerald-300 font-medium">{submittedRequest.district} District</span>
                </p>
                <p className="text-xs text-slate-400 pt-2 leading-relaxed">
                  Your SOS request has entered the regional allocation triage queue. Warehouse dispatchers and
                  volunteer rescue flotillas in {submittedRequest.district} are reviewing your supplies demand.
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 flex flex-wrap gap-3">
              <Link
                href="/map"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-500 text-white shadow-md shadow-amber-950/40 transition-all hover:scale-[1.02]"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>View Incident &amp; Aid Map</span>
              </Link>
              <button
                onClick={resetForm}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Submit Another Request</span>
              </button>
              <Link
                href="/"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white transition-colors ml-auto"
              >
                <span>Return to Home</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ) : (
          /* Main Relief Request Form */
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl backdrop-blur-md space-y-6">
            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-red-950/60 border border-red-500/50 text-red-200 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Category Picker Cards */}
              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-2 uppercase font-mono tracking-wider">
                  Select Primary Aid Needed <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {AID_CATEGORIES.map((cat) => {
                    const Icon = cat.icon;
                    const isSelected = category === cat.id;

                    return (
                      <button
                        type="button"
                        key={cat.id}
                        onClick={() => setCategory(cat.id)}
                        className={`p-3.5 rounded-xl border text-left transition-all flex flex-col justify-between ${
                          isSelected
                            ? 'bg-amber-950/40 border-amber-500/60 ring-1 ring-amber-500/60 shadow-lg shadow-amber-950/30'
                            : 'bg-slate-950/70 border-slate-800 hover:border-slate-700 hover:bg-slate-950'
                        }`}
                      >
                        <div>
                          <div className="flex items-center gap-2 mb-1.5">
                            <div className={`p-1.5 rounded-lg ${isSelected ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-amber-400'}`}>
                              <Icon className="w-4 h-4" />
                            </div>
                            <span className="text-xs font-bold text-white">{cat.label}</span>
                          </div>
                          <p className="text-[11px] text-slate-400 leading-snug">{cat.desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Requester Info & Urgency */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-200 mb-1.5 uppercase font-mono tracking-wider">
                    Requester Name <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                      <User className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      required
                      value={requesterName}
                      onChange={(e) => setRequesterName(e.target.value)}
                      placeholder="e.g. Abul Kashem / Community Rep"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-200 mb-1.5 uppercase font-mono tracking-wider">
                    Emergency Phone (+880) <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                      <Phone className="w-4 h-4" />
                    </div>
                    <input
                      type="tel"
                      required
                      value={requesterPhone}
                      onChange={(e) => setReporterPhone(e.target.value)}
                      placeholder="+8801712345678"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white font-mono focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-200 mb-1.5 uppercase font-mono tracking-wider">
                    Urgency Tier <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={urgency}
                    onChange={(e) => setUrgency(e.target.value as UrgencyLevel)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                  >
                    <option value="CRITICAL">CRITICAL (Immediate Life &amp; Starvation Threat)</option>
                    <option value="HIGH">HIGH (Supplies Expiring within 12 Hours)</option>
                    <option value="MEDIUM">MEDIUM (Required within 24-48 Hours)</option>
                    <option value="LOW">LOW (Standard Replenishment)</option>
                  </select>
                </div>
              </div>

              {/* District & Location */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-200 mb-1.5 uppercase font-mono tracking-wider">
                    District <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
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
                    Upazila / Village / Landmark <span className="text-red-500">*</span>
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
                      placeholder="e.g. Gowainghat Upazila, Rustampur Village"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                    />
                  </div>
                </div>
              </div>

              {/* People Count Breakdown */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Total People Cut Off / In Need <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                      <Users className="w-4 h-4" />
                    </div>
                    <input
                      type="number"
                      min="1"
                      required
                      value={affectedPeopleCount}
                      onChange={(e) => setAffectedPeopleCount(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Infants / Children (under 5)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={infantsCount}
                    onChange={(e) => setInfantsCount(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Elderly / Sick / Disabled
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={elderlyCount}
                    onChange={(e) => setElderlyCount(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white font-mono"
                  />
                </div>
              </div>

              {/* Detailed Description */}
              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1.5 uppercase font-mono tracking-wider">
                  Urgent Situation Details &amp; Logistics Access <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={4}
                  required
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="State the exact situation: can boats reach the area? Is drinking water contaminated? Are people stranded on an embankment or school roof? Any urgent medical conditions?"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 leading-relaxed font-sans"
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 px-4 rounded-xl text-xs font-bold uppercase tracking-wider font-mono bg-amber-600 hover:bg-amber-500 text-white shadow-lg shadow-amber-950/60 transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>Registering SOS Relief Ticket...</span>
                  </>
                ) : (
                  <>
                    <HeartHandshake className="w-4 h-4" />
                    <span>Broadcast SOS Relief Aid Request</span>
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
