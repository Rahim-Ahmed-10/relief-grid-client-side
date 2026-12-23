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
  Eye,
  EyeOff,
  Compass,
  Users,
  HeartHandshake,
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
  iconBg: string;
  icon: typeof Shield;
  desc: string;
}[] = [
  {
    role: 'COORDINATOR',
    label: 'Emergency Coordinator',
    badge: 'Field Ops Center',
    demoEmail: 'coordinator@reliefgrid.bd',
    demoPassword: 'Coordinator@123',
    color: 'bg-blue-50/70 border-blue-200 hover:border-blue-400 text-blue-900',
    iconBg: 'bg-blue-100 text-blue-700',
    icon: Compass,
    desc: 'Regional incident verification, priority scoring, and flotilla tasking.',
  },
  {
    role: 'ADMIN',
    label: 'System Admin',
    badge: 'National Director',
    demoEmail: 'admin@reliefgrid.bd',
    demoPassword: 'Admin@123',
    color: 'bg-red-50/70 border-red-200 hover:border-red-400 text-red-900',
    iconBg: 'bg-red-100 text-red-700',
    icon: Shield,
    desc: 'Strategic inter-agency authority and platform security.',
  },
  {
    role: 'ORGANIZATION',
    label: 'Relief Organization',
    badge: 'NGO / Gov Logistics',
    demoEmail: 'organization@reliefgrid.bd',
    demoPassword: 'Organization@123',
    organizationId: 'org-bdrcs-01',
    color: 'bg-purple-50/70 border-purple-200 hover:border-purple-400 text-purple-900',
    iconBg: 'bg-purple-100 text-purple-700',
    icon: Building2,
    desc: 'Inventory consignments, warehouse dispatch, and zero over-allocation.',
  },
  {
    role: 'SHELTER_MANAGER',
    label: 'Shelter Manager',
    badge: 'School & Cyclone Shelter',
    demoEmail: 'shelter@reliefgrid.bd',
    demoPassword: 'Shelter@123',
    color: 'bg-amber-50/70 border-amber-200 hover:border-amber-400 text-amber-900',
    iconBg: 'bg-amber-100 text-amber-700',
    icon: Users,
    desc: 'Evacuee intake register, bed allocation, and humanitarian facilities safety.',
  },
  {
    role: 'VOLUNTEER',
    label: 'Frontline Volunteer',
    badge: 'Rapid Rescue & First Aid',
    demoEmail: 'volunteer@reliefgrid.bd',
    demoPassword: 'Volunteer@123',
    color: 'bg-emerald-50/70 border-emerald-200 hover:border-emerald-400 text-emerald-900',
    iconBg: 'bg-emerald-100 text-emerald-700',
    icon: HeartHandshake,
    desc: 'Swift rescue boat crew, emergency medical nursing, and food distribution.',
  },
];

function formatNetworkError(err: unknown, fallback: string): string {
  if (err instanceof TypeError && /fetch/i.test(err.message)) {
    return 'Cannot connect to the backend API (http://localhost:5000). Verify the server is running.';
  }
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return fallback;
}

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
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [demoLoadingRole, setDemoLoadingRole] = useState<Role | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword;
  const passwordsMismatch = confirmPassword.length > 0 && password !== confirmPassword;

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
        return;
      }

      setErrorMessage(res.message || `Quick join failed for ${item.label}.`);
      setDemoLoadingRole(null);
    } catch (err) {
      setErrorMessage(formatNetworkError(err, 'Unable to connect to authentication server.'));
      setDemoLoadingRole(null);
    }
  };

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
        return;
      }

      setErrorMessage(res.message || 'Registration failed. Please check the entered data.');
      setIsLoading(false);
    } catch (err) {
      setErrorMessage(
        formatNetworkError(err, 'An unexpected error occurred during registration. Please try again.')
      );
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 flex flex-col justify-center items-center bg-slate-50 text-slate-900">
      <div className="w-full max-w-5xl space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2.5 group">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-red-600 to-orange-500 flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform">
              <Shield className="w-6 h-6" />
            </div>
            <span className="text-2xl font-extrabold tracking-tight text-slate-900">
              Relief<span className="text-red-600">Grid</span>
            </span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Create Responder Account
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 max-w-lg mx-auto">
            Onboard onto Bangladesh&apos;s disaster coordination network as a verified responder,
            organization, shelter lead, or volunteer.
          </p>
        </div>

        {/* Main Registration Card */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-6 pb-4 border-b border-slate-200">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-red-50 border border-red-100">
                <UserCheck className="w-4 h-4 text-red-600" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Official Responder Registration
                </h2>
                <p className="text-[11px] text-slate-500">
                  Fill in your operational details to access the command dashboard.
                </p>
              </div>
            </div>
            <span className="text-[11px] font-mono font-semibold text-slate-600 bg-slate-100 border border-slate-200 px-3 py-1 rounded-full">
              JWT Protected API
            </span>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <span className="font-bold text-red-900">Registration Notice: </span>
                <span>{errorMessage}</span>
              </div>
            </div>
          )}

          <form onSubmit={handleRegisterSubmit} className="space-y-6">
            {/* Step 1: Role Selection Cards */}
            <div className="space-y-2.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 font-mono">
                1. Select Coordination Role
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                {QUICK_JOIN_ROLES.map((item) => {
                  const Icon = item.icon;
                  const isSelected = selectedRole === item.role;
                  return (
                    <button
                      key={item.role}
                      type="button"
                      onClick={() => setSelectedRole(item.role)}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-slate-900 border-slate-900 text-white shadow-sm'
                          : 'bg-slate-50/70 border-slate-200 hover:border-slate-300 text-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <div
                          className={`p-1.5 rounded-lg ${
                            isSelected ? 'bg-white/15 text-white' : item.iconBg
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                        </div>
                        {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                      </div>
                      <div className="text-xs font-bold leading-tight">{item.label}</div>
                      <div
                        className={`text-[10px] mt-0.5 ${
                          isSelected ? 'text-slate-300' : 'text-slate-500'
                        }`}
                      >
                        {item.badge}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Personal & Operational Info */}
            <div className="space-y-3">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 font-mono">
                2. Responder Information
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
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
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 focus:bg-white border border-slate-300 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/15 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Official / Contact Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errorMessage) setErrorMessage(null);
                      }}
                      placeholder="rafiqul.ops@modmr.gov.bd"
                      className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-slate-50 focus:bg-white border border-slate-300 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/15 transition-all font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Emergency Mobile Phone (+880)
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+8801711223344"
                      className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-slate-50 focus:bg-white border border-slate-300 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/15 transition-all font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    District of Operation
                  </label>
                  <select
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 focus:bg-white border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/15 transition-all"
                  >
                    {DISTRICT_OPTIONS.map((d) => (
                      <option key={d} value={d}>
                        {d} District
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Organization ID <span className="text-slate-400 font-normal">(Optional)</span>
                  </label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={organizationId}
                      onChange={(e) => setOrganizationId(e.target.value)}
                      placeholder="e.g. org-bdrcs-01"
                      className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-slate-50 focus:bg-white border border-slate-300 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/15 transition-all font-mono"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Step 3: Security */}
            <div className="space-y-3">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 font-mono">
                3. Account Security
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Create Password (min 6 characters)
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (errorMessage) setErrorMessage(null);
                      }}
                      placeholder="••••••••••••"
                      className="w-full pl-9 pr-10 py-2.5 rounded-xl bg-slate-50 focus:bg-white border border-slate-300 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/15 transition-all font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      required
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        if (errorMessage) setErrorMessage(null);
                      }}
                      placeholder="••••••••••••"
                      className={`w-full pl-9 pr-10 py-2.5 rounded-xl bg-slate-50 focus:bg-white border text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 transition-all font-mono ${
                        passwordsMismatch
                          ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15'
                          : passwordsMatch
                          ? 'border-emerald-400 focus:border-emerald-500 focus:ring-emerald-500/15'
                          : 'border-slate-300 focus:border-red-500 focus:ring-red-500/15'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                      aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  {passwordsMatch && (
                    <p className="text-[11px] text-emerald-700 mt-1 font-medium">
                      Passwords match.
                    </p>
                  )}
                  {passwordsMismatch && (
                    <p className="text-[11px] text-red-600 mt-1 font-medium">
                      Passwords do not match.
                    </p>
                  )}
                </div>
              </div>
            </div>

            <p className="text-[11px] text-slate-500 leading-relaxed">
              By registering, you commit to accurate capacity reporting, impartiality, and zero
              diversion of emergency relief supplies under Bangladesh Disaster Management regulations.
            </p>

            <button
              type="submit"
              disabled={isLoading || demoLoadingRole !== null || passwordsMismatch}
              className="w-full py-3 px-4 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-700 text-white shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>Provisioning Responder Credentials...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Complete Registration &amp; Open Dashboard</span>
                </>
              )}
            </button>
          </form>

          <div className="mt-5 pt-5 border-t border-slate-200 text-center text-xs text-slate-600">
            Already hold an authorized responder credential?{' '}
            <Link href="/login" className="font-semibold text-red-600 hover:text-red-700 underline">
              Sign In to Your Account
            </Link>
          </div>
        </div>

        {/* Quick-Join Demo Section */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-200">
            <div className="flex items-center gap-2">
              <Radio className="w-4 h-4 text-emerald-600 animate-pulse" />
              <h2 className="text-sm font-bold text-slate-900">
                Instant Quick-Join Demo Access
              </h2>
            </div>
            <span className="text-[11px] font-mono font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
              One-Click JWT Login
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {QUICK_JOIN_ROLES.map((item) => {
              const Icon = item.icon;
              const isRoleLoading = demoLoadingRole === item.role;
              return (
                <button
                  key={item.role}
                  type="button"
                  disabled={demoLoadingRole !== null || isLoading}
                  onClick={() => handleQuickJoin(item)}
                  className={`p-3.5 rounded-2xl border text-left transition-all flex flex-col justify-between hover:-translate-y-0.5 hover:shadow-sm disabled:opacity-60 cursor-pointer ${item.color}`}
                >
                  <div>
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-2.5 ${item.iconBg}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="font-bold text-slate-900 text-xs">{item.label}</div>
                    <div className="text-[10px] text-slate-600 font-mono mt-0.5">{item.badge}</div>
                    <div className="text-[11px] text-slate-600 mt-2 line-clamp-2 leading-relaxed">
                      {item.desc}
                    </div>
                  </div>
                  <div className="pt-2.5 mt-3 border-t border-slate-200/80 text-[11px] font-bold text-slate-900 flex items-center justify-between">
                    {isRoleLoading ? (
                      <>
                        <span>Signing in...</span>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      </>
                    ) : (
                      <>
                        <span>Activate Demo</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="text-center text-xs text-slate-500">
          Official Bangladesh Disaster Response Network • 24/7 Security Auditing Enabled
        </div>
      </div>
    </div>
  );
}