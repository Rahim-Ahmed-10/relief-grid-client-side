'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Shield,
  UserCheck,
  Lock,
  Mail,
  Phone,
  Building2,
  ArrowRight,
  Radio,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useReliefStore } from '@/store/reliefStore';
import { Role, DEFAULT_USERS } from '@/lib/types';

const DISTRICT_OPTIONS = [
  'Sylhet',
  'Sunamganj',
  'Feni',
  'Noakhali',
  'Kurigram',
  'Gaibandha',
  'Satkhira',
  'Khulna',
  'Bhola',
  "Cox's Bazar",
  'Sirajganj',
  'Netrokona',
  'Dhaka',
  'Chittagong',
  'Barisal',
];

const QUICK_JOIN_ROLES: {
  role: Role;
  label: string;
  badge: string;
  demoEmail: string;
  demoPassword: string;
  organizationId?: string;
  color: string;
  desc: string;
}[] = [
  {
    role: 'COORDINATOR',
    label: 'Emergency Coordinator',
    badge: 'Field Ops Center',
    demoEmail: 'coordinator@reliefgrid.bd',
    demoPassword: 'Coordinator@123',
    color: 'bg-blue-950/40 border-blue-500/40 text-blue-300',
    desc: 'Regional incident verification, priority scoring, and flotilla tasking.',
  },
  {
    role: 'ADMIN',
    label: 'System Admin',
    badge: 'National Director',
    demoEmail: 'admin@reliefgrid.bd',
    demoPassword: 'Admin@123',
    color: 'bg-red-950/40 border-red-500/40 text-red-300',
    desc: 'Strategic inter-agency authority and platform security.',
  },
  {
    role: 'ORGANIZATION',
    label: 'Relief Organization',
    badge: 'NGO / Gov Logistics',
    demoEmail: 'organization@reliefgrid.bd',
    demoPassword: 'Organization@123',
    organizationId: 'org-bdrcs-01',
    color: 'bg-purple-950/40 border-purple-500/40 text-purple-300',
    desc: 'Inventory consignments, warehouse dispatch, and zero over-allocation.',
  },
  {
    role: 'SHELTER_MANAGER',
    label: 'Shelter Manager',
    badge: 'School & Cyclone Shelter',
    demoEmail: 'shelter@reliefgrid.bd',
    demoPassword: 'Shelter@123',
    color: 'bg-amber-950/40 border-amber-500/40 text-amber-300',
    desc: 'Evacuee intake register, bed allocation, and humanitarian facilities safety.',
  },
  {
    role: 'VOLUNTEER',
    label: 'Frontline Volunteer',
    badge: 'Rapid Rescue & First Aid',
    demoEmail: 'volunteer@reliefgrid.bd',
    demoPassword: 'Volunteer@123',
    color: 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300',
    desc: 'Swift rescue boat crew, emergency medical nursing, and food distribution.',
  },
];

export default function RegisterPage() {
  const router = useRouter();
  const { register, demoLogin } = useAuth();
  const { setAuthSession } = useReliefStore();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('+8801');
  const [selectedRole, setSelectedRole] = useState<Role>('COORDINATOR');
  const [organizationId, setOrganizationId] = useState('');
  const [district, setDistrict] = useState('Sylhet');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [demoLoadingRole, setDemoLoadingRole] = useState<Role | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Quick 1-click demo login via JWT backend API
  const handleQuickJoin = async (item: (typeof QUICK_JOIN_ROLES)[number]) => {
    setErrorMessage(null);
    setDemoLoadingRole(item.role);

    try {
      const demoUser = DEFAULT_USERS[item.role];
      const res = await demoLogin({
        name: demoUser.name,
        email: item.demoEmail,
        password: item.demoPassword,
        role: item.role,
        organizationId: item.organizationId,
        district: demoUser.district,
        phone: demoUser.phone,
      });

      if (res.success && res.token && res.user) {
        setAuthSession(res.user, res.token);
        router.push('/dashboard');
      } else {
        setErrorMessage(res.message || `Quick join failed for ${item.label}.`);
        setDemoLoadingRole(null);
      }
    } catch (err) {
      console.error('Quick join error:', err);
      setErrorMessage('Unable to connect to authentication server.');
      setDemoLoadingRole(null);
    }
  };

  // Standard registration submit
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!fullName.trim()) {
      setErrorMessage('Please enter your full name.');
      return;
    }

    if (!email.trim()) {
      setErrorMessage('Please enter your official email address.');
      return;
    }

    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match. Please re-enter your password.');
      return;
    }

    setIsLoading(true);

    try {
      const res = await register({
        name: fullName.trim(),
        email: email.trim(),
        password,
        role: selectedRole,
        organizationId: organizationId.trim() || undefined,
        district,
        phone: phone.trim(),
      });

      if (res.success && res.token && res.user) {
        setAuthSession(res.user, res.token);
        router.push('/dashboard');
      } else {
        setErrorMessage(res.message || 'Registration failed. Please check the entered data.');
        setIsLoading(false);
      }
    } catch (err) {
      console.error('Registration submit error:', err);
      setErrorMessage('An unexpected error occurred during registration. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 flex flex-col justify-center items-center bg-slate-950 text-slate-100">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(220,38,38,0.1),transparent_70%)] pointer-events-none" />

      <div className="w-full max-w-4xl relative z-10 space-y-8">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2.5 mb-2 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-600 to-amber-600 flex items-center justify-center text-white shadow-lg border border-red-500/30 group-hover:scale-105 transition-transform">
              <Shield className="w-5 h-5" />
            </div>
            <span className="text-2xl font-bold tracking-tight text-white">
              Relief<span className="text-red-500">Grid</span>
            </span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Register for ReliefGrid Disaster Network
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto">
            Join the national response ecosystem. Onboard as an authorized Emergency Coordinator,
            Relief Organization, Shelter Manager, Volunteer, or Administrator.
          </p>
        </div>

        {/* ===================================================================
            SECTION 1: STANDARD REGISTRATION FORM (Connected to API)
        =================================================================== */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl backdrop-blur-md">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-red-400" />
              <h2 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                Official Responder Registration
              </h2>
            </div>
            <span className="text-[11px] font-mono text-slate-400 bg-slate-950/80 border border-slate-800 px-2.5 py-0.5 rounded-full">
              JWT Protected API
            </span>
          </div>

          {/* Error Alert Message */}
          {errorMessage && (
            <div className="mb-4 p-3 rounded-xl bg-red-950/50 border border-red-500/40 text-red-200 text-xs flex items-start gap-2.5 animate-fadeIn">
              <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <span className="font-semibold text-white">Registration Notice: </span>
                <span>{errorMessage}</span>
              </div>
            </div>
          )}

          <form onSubmit={handleRegisterSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Full Name */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder="e.g. Commander Rafiqul Hasan"
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
                />
              </div>

              {/* Official Email */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Official / Contact Email
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    placeholder="rafiqul.ops@modmr.gov.bd"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 font-mono"
                  />
                </div>
              </div>

              {/* Phone Number */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Emergency Mobile Phone (+880)
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                    <Phone className="w-4 h-4" />
                  </div>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+8801711223344"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 font-mono"
                  />
                </div>
              </div>

              {/* District of Operation */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  District of Operation / Headquarters
                </label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
                >
                  {DISTRICT_OPTIONS.map((d) => (
                    <option key={d} value={d}>
                      {d} District
                    </option>
                  ))}
                </select>
              </div>

              {/* Designated Role */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Designated Coordination Role
                </label>
                <select
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value as Role)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
                >
                  <option value="COORDINATOR">Emergency Coordinator (Regional Ops Commander)</option>
                  <option value="ADMIN">System Admin (National Director / MoDMR)</option>
                  <option value="ORGANIZATION">Relief Organization (NGO / Supply Logistics)</option>
                  <option value="SHELTER_MANAGER">Shelter Manager (Safe Haven Intake)</option>
                  <option value="VOLUNTEER">Frontline Volunteer (Rescue &amp; Field Aid)</option>
                </select>
              </div>

              {/* Optional Organization ID */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Organization ID (Optional)
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={organizationId}
                    onChange={(e) => setOrganizationId(e.target.value)}
                    placeholder="e.g. org-bdrcs-01"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 font-mono"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Create Password (min 6 characters)
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    placeholder="••••••••••••"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 font-mono"
                  />
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Confirm Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    placeholder="••••••••••••"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Terms notice */}
            <p className="text-[11px] text-slate-400 leading-relaxed pt-2">
              By registering, you commit to upholding the humanitarian principles of impartiality,
              accurate capacity reporting, and zero diversion of emergency relief goods under Bangladesh
              Disaster Management regulations.
            </p>

            {/* Submit Button with Loading Spinner */}
            <button
              type="submit"
              disabled={isLoading || demoLoadingRole !== null}
              className="w-full py-2.5 px-4 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-950/50 transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>Provisioning Responder Credentials on Server...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Complete Registration &amp; Open Command Dashboard</span>
                </>
              )}
            </button>
          </form>

          {/* Toggle link to Login */}
          <div className="mt-4 pt-4 border-t border-slate-800 text-center text-xs text-slate-400">
            Already hold an authorized responder credential?{' '}
            <Link href="/login" className="font-semibold text-red-400 hover:text-red-300 underline">
              Sign In to Your Account
            </Link>
          </div>
        </div>

        {/* ===================================================================
            SECTION 2: ONE-CLICK QUICK JOIN DEMO BUTTONS (via JWT API)
        =================================================================== */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl backdrop-blur-md">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
              <h2 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                Instant Quick-Join Demo Access
              </h2>
            </div>
            <span className="text-[11px] font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-800/50 px-2 py-0.5 rounded-full">
              JWT Backend Authenticated
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {QUICK_JOIN_ROLES.map((item) => {
              const isRoleLoading = demoLoadingRole === item.role;
              return (
                <button
                  key={item.role}
                  type="button"
                  disabled={demoLoadingRole !== null || isLoading}
                  onClick={() => handleQuickJoin(item)}
                  className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between hover:scale-[1.02] shadow-sm disabled:opacity-60 ${item.color}`}
                >
                  <div>
                    <div className="font-bold text-white text-xs">{item.label}</div>
                    <div className="text-[10px] text-slate-300 font-mono mt-0.5">{item.badge}</div>
                    <div className="text-[10px] text-slate-400 mt-2 line-clamp-2 leading-relaxed">
                      {item.desc}
                    </div>
                  </div>
                  <div className="pt-2 mt-2 border-t border-slate-800/60 text-[11px] font-bold text-white flex items-center justify-between">
                    {isRoleLoading ? (
                      <>
                        <span>Signing in...</span>
                        <Loader2 className="w-3 h-3 animate-spin" />
                      </>
                    ) : (
                      <>
                        <span>Activate Demo</span>
                        <ArrowRight className="w-3 h-3" />
                      </>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Emergency Info Footer */}
        <div className="text-center text-xs text-slate-500">
          Official Bangladesh Disaster Response Network • 24/7 Security Auditing Enabled
        </div>
      </div>
    </div>
  );
}
