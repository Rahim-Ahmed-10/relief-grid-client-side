'use client';

import React from 'react';
import Link from 'next/link';
import {
  Shield,
  PhoneCall,
  MapPin,
  HeartHandshake,
  Building2,
  Users,
  Box,
  PieChart,
  LifeBuoy,
  AlertTriangle,
  Radio,
  ExternalLink,
  ChevronRight,
} from 'lucide-react';
import { useReliefStore } from '@/store/reliefStore';
import { Role } from '@/lib/types';

export function Footer() {
  const { currentRole, switchRole } = useReliefStore();

  const emergencyHelplines = [
    { number: '999', name: 'National Emergency Service', desc: 'Police, Fire Service, Ambulance', primary: true },
    { number: '1090', name: 'Disaster Early Warning', desc: 'MoDMR / DDM Toll-Free IVR Service', primary: true },
    { number: '16163', name: 'Fire Service Central Ops', desc: 'Deep Water & Urban Search & Rescue', primary: false },
    { number: '+880 2 48310188', name: 'Red Crescent Ops Room', desc: 'BDRCS Disaster Operations Center', primary: false },
    { number: '+880 1713 006221', name: 'FFWC Flood Warnings', desc: 'Water Development Board River Levels', primary: false },
  ];

  const roleHighlights: { role: Role; title: string; badge: string; desc: string }[] = [
    {
      role: 'ADMIN',
      title: 'National Director (Admin)',
      badge: 'MoDMR HQ',
      desc: 'National command, strategic inter-agency coordination, user authentication, and system policy.',
    },
    {
      role: 'COORDINATOR',
      title: 'Regional Ops Commander',
      badge: 'Field Triage',
      desc: 'Incident verification, multi-district task allocation, and dynamic rescue flotilla deployment.',
    },
    {
      role: 'ORGANIZATION',
      title: 'Humanitarian Partner',
      badge: 'BDRCS / BRAC',
      desc: 'Warehouse stock dispatch, relief consignment tracking, and supply chain integrity without over-allocation.',
    },
    {
      role: 'SHELTER_MANAGER',
      title: 'Shelter Manager',
      badge: 'Cyclone Killa',
      desc: 'Real-time evacuee intake, strict capacity protection, sanitation, and vulnerable care facilities.',
    },
    {
      role: 'VOLUNTEER',
      title: 'Frontline Responder',
      badge: 'Rapid Volunteer',
      desc: 'Swift-water rescue, engine boat piloting, emergency trauma first aid, and community ration distribution.',
    },
  ];

  return (
    <footer className="w-full border-t border-slate-800 bg-slate-950 text-slate-300">
      {/* Emergency Hotlines Strip */}
      <div className="border-b border-slate-800/80 bg-slate-900/60 px-4 py-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-red-600/20 border border-red-500/40 flex items-center justify-center text-red-400">
                <PhoneCall className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white tracking-tight">
                  24/7 Bangladesh Disaster & Emergency Response Hotlines
                </h4>
                <p className="text-xs text-slate-400">
                  Immediate emergency assistance, water rescue dispatch, and flood warning hotlines
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 bg-emerald-950/40 border border-emerald-800/50 px-3 py-1.5 rounded-full w-fit">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              ALL HOTLINES MONITORED & ACTIVE
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {emergencyHelplines.map((line) => (
              <a
                key={line.number}
                href={`tel:${line.number.replace(/\s+/g, '')}`}
                className={`p-3 rounded-xl border transition-all flex flex-col justify-between group ${
                  line.primary
                    ? 'bg-red-950/30 border-red-800/60 hover:bg-red-900/40 hover:border-red-600'
                    : 'bg-slate-900/40 border-slate-800 hover:bg-slate-800/60 hover:border-slate-700'
                }`}
              >
                <div>
                  <div className="text-[11px] text-slate-400 font-medium truncate">{line.name}</div>
                  <div className="text-lg font-bold font-mono text-white group-hover:text-red-400 transition-colors">
                    {line.number}
                  </div>
                </div>
                <div className="text-[10px] text-slate-400 mt-1 line-clamp-1">{line.desc}</div>
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Main Footer Links & Mission */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-10">
          {/* Mission & Brand */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-600 to-amber-600 flex items-center justify-center text-white shadow-lg border border-red-500/30">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xl font-bold text-white tracking-tight">
                  Relief<span className="text-red-500">Grid</span>
                </span>
                <span className="ml-2 text-xs text-red-400 font-mono font-semibold">BANGLADESH</span>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed max-w-md">
              ReliefGrid is Bangladesh&apos;s unified open crisis management and relief coordination
              infrastructure. Designed to withstand monsoon floods, tropical cyclones, and riverbank
              erosion, it connects affected citizens, volunteer rescue teams, humanitarian NGOs,
              and cyclone shelter coordinators into one synchronized command grid.
            </p>

            <div className="flex flex-wrap gap-2 pt-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] bg-slate-900 text-slate-300 border border-slate-800 font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                Zero Over-Allocation
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] bg-slate-900 text-slate-300 border border-slate-800 font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                Capacity Protected
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] bg-slate-900 text-slate-300 border border-slate-800 font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                Multi-Factor Priority
              </span>
            </div>
          </div>

          {/* Quick Operations Links */}
          <div className="space-y-3">
            <h5 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
              Operations
            </h5>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/" className="hover:text-red-400 transition-colors flex items-center gap-1">
                  <ChevronRight className="w-3 h-3 text-slate-400" /> Home Overview
                </Link>
              </li>
              <li>
                <Link href="/map" className="hover:text-red-400 transition-colors flex items-center gap-1">
                  <ChevronRight className="w-3 h-3 text-slate-400" /> Live Incident Map
                </Link>
              </li>
              <li>
                <Link href="/report-incident" className="hover:text-red-400 transition-colors flex items-center gap-1 text-red-400 font-semibold">
                  <ChevronRight className="w-3 h-3 text-red-400" /> Report Disaster Incident
                </Link>
              </li>
              <li>
                <Link href="/request-relief" className="hover:text-red-400 transition-colors flex items-center gap-1">
                  <ChevronRight className="w-3 h-3 text-slate-400" /> Request Relief Aid
                </Link>
              </li>
              <li>
                <Link href="/shelters" className="hover:text-red-400 transition-colors flex items-center gap-1">
                  <ChevronRight className="w-3 h-3 text-slate-400" /> Cyclone Shelters
                </Link>
              </li>
              <li>
                <Link href="/analytics" className="hover:text-red-400 transition-colors flex items-center gap-1">
                  <ChevronRight className="w-3 h-3 text-slate-400" /> Analytics & Reports
                </Link>
              </li>
            </ul>
          </div>

          {/* Partner Organizations */}
          <div className="space-y-3">
            <h5 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
              Coordination Partners
            </h5>
            <ul className="space-y-2 text-xs text-slate-400">
              <li className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                <span>Bangladesh Red Crescent (BDRCS)</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                <span>Cyclone Preparedness (CPP)</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                <span>Fire Service & Civil Defence (FSCD)</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span>
                <span>BRAC Humanitarian Programme</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-500"></span>
                <span>UN World Food Programme (WFP)</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                <span>Dept. of Disaster Management (DDM)</span>
              </li>
            </ul>
          </div>

          {/* Priority Vulnerable Districts */}
          <div className="space-y-3">
            <h5 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
              Vulnerable Basins
            </h5>
            <div className="flex flex-wrap gap-1.5 text-[11px]">
              {['Sunamganj (Haor)', 'Sylhet (Surma)', 'Feni (Muhuri)', 'Kurigram (Jamuna)', 'Satkhira (Coastal)', 'Bhola (Meghna)', 'Cox\'s Bazar (Hilly)', 'Noakhali (Coastal)'].map((zone) => (
                <span
                  key={zone}
                  className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300"
                >
                  {zone}
                </span>
              ))}
            </div>
            <p className="text-[11px] text-slate-400 pt-2">
              Operational reference: Disaster Management Act 2012 & Standing Orders on Disaster (SOD).
            </p>
          </div>
        </div>

        {/* The 5 Roles Overview Section */}
        <div className="mt-12 pt-8 border-t border-slate-800/80">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div>
              <h5 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
                <Users className="w-4 h-4 text-red-400" />
                The 5 ReliefGrid Coordination Roles
              </h5>
              <p className="text-xs text-slate-400">
                Each actor in the disaster lifecycle possesses tailored operational permissions and responsibilities.
              </p>
            </div>
            <div className="text-xs text-slate-400">
              Active role: <span className="font-bold text-white font-mono">{currentRole}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3">
            {roleHighlights.map((item) => {
              const isSelected = item.role === currentRole;
              return (
                <div
                  key={item.role}
                  className={`p-3.5 rounded-xl border text-xs transition-all ${
                    isSelected
                      ? 'bg-slate-800/90 border-red-500/60 shadow-md shadow-red-950/40 ring-1 ring-red-500/40'
                      : 'bg-slate-900/50 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-bold text-white text-xs">{item.title}</span>
                    <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-slate-800 text-slate-400 border border-slate-700">
                      {item.badge}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed mb-3">
                    {item.desc}
                  </p>
                  <button
                    onClick={() => switchRole(item.role)}
                    className={`w-full py-1 px-2 rounded text-[11px] font-semibold transition-colors flex items-center justify-center gap-1 ${
                      isSelected
                        ? 'bg-red-600 text-white cursor-default'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                    }`}
                  >
                    {isSelected ? '✓ Active Role' : 'Switch Role'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Copyright and System Metadata */}
        <div className="mt-12 pt-6 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span>© 2026 ReliefGrid Bangladesh. All rights reserved.</span>
            <span>•</span>
            <span className="text-slate-400">Open Disaster Response Architecture</span>
          </div>

          <div className="flex items-center gap-4 text-[11px] font-mono">
            <span>Engine: Deterministic Mulberry32</span>
            <span>•</span>
            <span>Zero Over-Allocation Guard Active</span>
            <span>•</span>
            <span className="text-emerald-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block"></span>
              System 100% Operational
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
