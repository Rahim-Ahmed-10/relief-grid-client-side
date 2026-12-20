'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Users,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  PhoneCall,
  Mail,
  MapPin,
  HeartHandshake,
  Camera,
  X,
  Plus,
  Shield,
  Activity,
  UserCheck,
} from 'lucide-react';
import { useReliefStore } from '@/store/reliefStore';
import { Volunteer, VolunteerStatus } from '@/lib/types';

const SAMPLE_FIELD_REPORTS = [
  {
    id: 'rep-01',
    author: 'Farzana Akter Ritu',
    role: 'Rapid Rescue Swimmer',
    location: 'Tahirpur Embankment, Sunamganj',
    time: '2 hours ago',
    text: 'Water level rose 4 inches in the last hour. Evacuated 14 elderly residents by wooden trawler to Tahirpur Govt High School Shelter. All safe.',
    image: 'https://images.unsplash.com/photo-1547683905-f686c993aae5?w=500&auto=format&fit=crop&q=80',
    type: 'SWIFT_WATER_RESCUE',
  },
  {
    id: 'rep-02',
    author: 'Tanvir Ahmed',
    role: 'Logistics Volunteer',
    location: 'Companiganj Ghat, Sylhet',
    time: '3 hours ago',
    text: 'Completed distribution of 350 bags of Flattened Rice (Chira) and Molasses (Gur). Clean drinking water remains the #1 requested supply.',
    image: 'https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=500&auto=format&fit=crop&q=80',
    type: 'RATION_DISTRIBUTION',
  },
  {
    id: 'rep-03',
    author: 'Shakib Al Hasan',
    role: 'Medical First Aid Nurse',
    location: 'Muhuri River Crossing, Feni',
    time: '5 hours ago',
    text: 'Administered IV cholera saline to 8 flood patients suffering from acute dehydration. Transferred 2 critical cases to Upazila Health Complex.',
    image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500&auto=format&fit=crop&q=80',
    type: 'MEDICAL_FIRST_AID',
  },
];

export default function VolunteersPage() {
  const {
    volunteers,
    tasks,
    assignVolunteerToTask,
    currentRole,
  } = useReliefStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('ALL');
  const [selectedSkill, setSelectedSkill] = useState<string>('ALL');

  // Task assignment modal state
  const [assigningVolunteer, setAssigningVolunteer] = useState<Volunteer | null>(null);
  const [targetTaskId, setTargetTaskId] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Filtered volunteers
  const filteredVolunteers = useMemo(() => {
    return volunteers.filter((vol) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          vol.name.toLowerCase().includes(q) ||
          vol.phone.toLowerCase().includes(q) ||
          vol.district.toLowerCase().includes(q) ||
          vol.upazila.toLowerCase().includes(q) ||
          vol.bloodGroup.toLowerCase().includes(q) ||
          vol.skills.some((s) => s.toLowerCase().includes(q));
        if (!matches) return false;
      }

      if (selectedStatus !== 'ALL' && vol.status !== selectedStatus) {
        return false;
      }

      if (selectedDistrict !== 'ALL' && vol.district !== selectedDistrict) {
        return false;
      }

      if (selectedSkill !== 'ALL' && !vol.skills.includes(selectedSkill)) {
        return false;
      }

      return true;
    });
  }, [volunteers, searchQuery, selectedStatus, selectedDistrict, selectedSkill]);

  // Summary Metrics
  const metrics = useMemo(() => {
    const total = volunteers.length;
    const onDuty = volunteers.filter((v) => v.status === 'ON_DUTY').length;
    const available = volunteers.filter((v) => v.status === 'AVAILABLE').length;
    const offDuty = volunteers.filter((v) => v.status === 'UNAVAILABLE').length;

    return { total, onDuty, available, offDuty };
  }, [volunteers]);

  // Unique skills for filtering
  const allSkills = useMemo(() => {
    const set = new Set<string>();
    volunteers.forEach((v) => v.skills.forEach((s) => set.add(s)));
    return Array.from(set).sort();
  }, [volunteers]);

  // Open tasks list
  const openTasks = useMemo(() => {
    return tasks.filter((t) => t.status !== 'COMPLETED');
  }, [tasks]);

  const handleAssignTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assigningVolunteer || !targetTaskId) return;

    assignVolunteerToTask(targetTaskId, assigningVolunteer.id);
    setToastMessage(`✓ Assigned volunteer ${assigningVolunteer.name} to task #${targetTaskId}. Status updated to ON DUTY.`);
    setAssigningVolunteer(null);
    setTargetTaskId('');
    setTimeout(() => setToastMessage(null), 4000);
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
            <HeartHandshake className="w-4 h-4 text-emerald-600" />
            <span className="text-xs font-mono uppercase font-bold text-emerald-700 tracking-wider">
              Frontline Mobilization Roster
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Disaster Volunteer Personnel & Duty Board
          </h1>
          <p className="text-xs text-slate-600 mt-0.5">
            100 registered emergency responders categorized by skill, blood group, and operational readiness.
          </p>
        </div>

        <Link
          href="/teams"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 shadow-xs transition-all flex-shrink-0"
        >
          <Users className="w-4 h-4 text-cyan-600" />
          Field Flotillas & Teams
        </Link>
      </div>

      {/* KPI Status Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <div className="text-[10px] uppercase font-mono text-slate-500">Total Volunteers</div>
          <div className="text-2xl font-bold text-slate-900 font-mono mt-0.5">{metrics.total}</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-white border border-emerald-200 shadow-sm">
          <div className="text-[10px] uppercase font-mono text-emerald-700 font-semibold">Ready for Dispatch</div>
          <div className="text-2xl font-bold text-emerald-600 font-mono mt-0.5">{metrics.available}</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-white border border-purple-200 shadow-sm">
          <div className="text-[10px] uppercase font-mono text-purple-700 font-semibold">Active On Duty</div>
          <div className="text-2xl font-bold text-purple-600 font-mono mt-0.5">{metrics.onDuty}</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <div className="text-[10px] uppercase font-mono text-slate-500">Off Duty / Rest</div>
          <div className="text-2xl font-bold text-slate-600 font-mono mt-0.5">{metrics.offDuty}</div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="md:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by volunteer name, skill, phone number, blood group..."
              className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-emerald-500"
            >
              <option value="ALL">All Deployment Statuses</option>
              <option value="AVAILABLE">AVAILABLE (Standby for dispatch)</option>
              <option value="ON_DUTY">ON DUTY (Active in field)</option>
              <option value="UNAVAILABLE">UNAVAILABLE (Resting / Off duty)</option>
            </select>
          </div>

          <div>
            <select
              value={selectedSkill}
              onChange={(e) => setSelectedSkill(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-emerald-500"
            >
              <option value="ALL">All Specialized Skills</option>
              {allSkills.map((sk) => (
                <option key={sk} value={sk}>
                  {sk}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-slate-600 text-[11px]">Base District:</span>
            <select
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="px-2.5 py-1 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-emerald-500"
            >
              <option value="ALL">All 11 Hotspot Districts</option>
              {['Sunamganj', 'Sylhet', 'Feni', 'Noakhali', 'Kurigram', 'Satkhira', 'Khulna', 'Bhola', 'Cox\'s Bazar', 'Sirajganj', 'Netrokona'].map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div className="text-slate-600 font-mono text-[11px]">
            Showing <strong className="text-slate-900">{filteredVolunteers.length}</strong> volunteers
          </div>
        </div>
      </div>

      {/* Volunteers Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredVolunteers.slice(0, 30).map((vol) => {
          const isDuty = vol.status === 'ON_DUTY';
          const isAvail = vol.status === 'AVAILABLE';

          return (
            <div
              key={vol.id}
              className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-slate-300 transition-all flex flex-col justify-between shadow-sm group"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-red-50 text-red-700 border border-red-200">
                      Blood: {vol.bloodGroup}
                    </span>
                    <span className="text-[10px] font-mono text-slate-500">
                      {vol.upazila}, {vol.district}
                    </span>
                  </div>

                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                      isDuty
                        ? 'bg-purple-50 text-purple-700 border border-purple-200'
                        : isAvail
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-slate-100 text-slate-600 border border-slate-200'
                    }`}
                  >
                    {vol.status.replace(/_/g, ' ')}
                  </span>
                </div>

                <h3 className="font-bold text-slate-900 text-sm group-hover:text-emerald-700 transition-colors">
                  {vol.name}
                </h3>

                <div className="text-xs text-slate-500 font-mono mt-0.5 flex items-center gap-1">
                  <PhoneCall className="w-3 h-3 text-slate-400" />
                  <span>{vol.phone}</span>
                </div>

                {/* Skills tags */}
                <div className="flex flex-wrap gap-1 mt-3">
                  {vol.skills.map((sk) => (
                    <span
                      key={sk}
                      className="px-2 py-0.5 rounded-md text-[10px] font-mono bg-slate-100 text-slate-700 border border-slate-200"
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </div>

              {/* Action Button */}
              <div className="pt-3 mt-3 border-t border-slate-200 flex items-center justify-between">
                <span className="text-[10px] font-mono text-slate-500">
                  {vol.teamId ? `Team: ${vol.teamId}` : 'Independent Unit'}
                </span>

                <button
                  onClick={() => {
                    setAssigningVolunteer(vol);
                    if (openTasks.length > 0) setTargetTaskId(openTasks[0].id);
                  }}
                  className="px-3 py-1 rounded-xl text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 transition-colors"
                >
                  Assign Task
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {filteredVolunteers.length > 30 && (
        <div className="text-center py-4 text-xs text-slate-500 font-mono">
          Showing 30 of {filteredVolunteers.length} volunteers. Refine search or filter by skill.
        </div>
      )}

      {/* =====================================================================
          FIELD REPORTS & FRONTLINE PHOTO NOTES
      ===================================================================== */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <Camera className="w-4 h-4 text-purple-600" />
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider font-mono">
              Frontline Volunteer Field Reports & Visual Intel
            </h3>
          </div>
          <span className="text-xs text-slate-500 font-mono">
            Ground Truth Intelligence
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {SAMPLE_FIELD_REPORTS.map((rep) => (
            <div
              key={rep.id}
              className="rounded-2xl bg-slate-50 border border-slate-200 overflow-hidden flex flex-col justify-between"
            >
              <div className="relative h-44 w-full">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={rep.image}
                  alt={rep.author}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-2 left-2 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-900/80 text-white backdrop-blur-sm">
                  {rep.type.replace(/_/g, ' ')}
                </div>
              </div>

              <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono">
                    <span className="font-bold text-slate-900">{rep.author}</span>
                    <span>{rep.time}</span>
                  </div>
                  <div className="text-[10px] text-red-600 font-mono flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3" />
                    {rep.location}
                  </div>
                  <p className="text-xs text-slate-700 mt-2 leading-relaxed">
                    &quot;{rep.text}&quot;
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-200 text-[10px] text-slate-500 font-mono">
                  Role: {rep.role}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* =====================================================================
          TASK ASSIGNMENT MODAL
      ===================================================================== */}
      {assigningVolunteer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative space-y-4 animate-scaleUp">
            <div className="flex items-start justify-between pb-3 border-b border-slate-200">
              <div>
                <span className="text-[10px] font-mono text-emerald-700 font-bold uppercase tracking-wider">
                  Field Task Assignment
                </span>
                <h3 className="text-lg font-bold text-slate-900 tracking-tight">
                  Deploy {assigningVolunteer.name}
                </h3>
              </div>
              <button
                onClick={() => setAssigningVolunteer(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Volunteer Skills:</span>
                <span className="text-slate-900 font-mono">{assigningVolunteer.skills.slice(0, 2).join(', ')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Current Status:</span>
                <span className="text-emerald-700 font-mono">{assigningVolunteer.status}</span>
              </div>
            </div>

            <form onSubmit={handleAssignTaskSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Select Open Task *
                </label>
                <select
                  value={targetTaskId}
                  onChange={(e) => setTargetTaskId(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-emerald-500"
                >
                  {openTasks.map((t) => (
                    <option key={t.id} value={t.id}>
                      [{t.priority}] {t.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setAssigningVolunteer(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-all"
                >
                  Confirm & Dispatch Volunteer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
