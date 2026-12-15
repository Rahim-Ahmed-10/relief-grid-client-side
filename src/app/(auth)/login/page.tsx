'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Shield,
  UserCheck,
  Lock,
  Mail,
  ArrowRight,
  Radio,
  PhoneCall,
  Building2,
  HeartHandshake,
  Users,
  Compass,
  AlertCircle,
  Loader2,
  KeyRound,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useReliefStore } from '@/store/reliefStore';
import { Role, DEFAULT_USERS } from '@/lib/types';

interface DemoRoleConfig {
  role: Role;
  title: string;
  badge: string;
  demoEmail: string;
  demoPassword: string;
  organizationId?: string;
  user: (typeof DEFAULT_USERS)[Role];
  desc: string;
  color: string;
  bg: string;
  border: string;
  icon: typeof Shield;
}

const DEMO_ROLES: DemoRoleConfig[] = [
  {
    role: 'COORDINATOR',
    title: 'Emergency Coordinator',
    badge: 'Sylhet Ops Commander',
    demoEmail: 'coordinator@reliefgrid.bd',
    demoPassword: 'Coordinator@123',
    user: DEFAULT_USERS.COORDINATOR,
    desc: 'Incident priority triage, rescue flotilla dispatch, and multi-district emergency tasking.',
    color: 'text-blue-400',
    bg: 'bg-blue-950/30 hover:bg-blue-900/40',
    border: 'border-blue-500/30 hover:border-blue-500/60',
    icon: Compass,
  },
  {
    role: 'ADMIN',
    title: 'System Admin',
    badge: 'MoDMR National Director',
    demoEmail: 'admin@reliefgrid.bd',
    demoPassword: 'Admin@123',
    user: DEFAULT_USERS.ADMIN,
    desc: 'National command authority, full security privileges, and strategic inter-agency oversight.',
    color: 'text-red-400',
    bg: 'bg-red-950/30 hover:bg-red-900/40',
    border: 'border-red-500/30 hover:border-red-500/60',
    icon: Shield,
  },
  {
    role: 'ORGANIZATION',
    title: 'Relief Organization',
    badge: 'BDRCS Disaster Lead',
    demoEmail: 'organization@reliefgrid.bd',
    demoPassword: 'Organization@123',
    organizationId: 'org-bdrcs-01',
    user: DEFAULT_USERS.ORGANIZATION,
    desc: 'Warehouse inventory supply chains, zero over-allocation guarantees, and convoy transit.',
    color: 'text-purple-400',
    bg: 'bg-purple-950/30 hover:bg-purple-900/40',
    border: 'border-purple-500/30 hover:border-purple-500/60',
    icon: Building2,
  },
  {
    role: 'SHELTER_MANAGER',
    title: 'Shelter Manager',
    badge: 'Cyclone Killa Commander',
    demoEmail: 'shelter@reliefgrid.bd',
    demoPassword: 'Shelter@123',
    user: DEFAULT_USERS.SHELTER_MANAGER,
    desc: 'Safe haven admissions, strict capacity invariant protection, and evacuee dignity care.',
    color: 'text-amber-400',
    bg: 'bg-amber-950/30 hover:bg-amber-900/40',
    border: 'border-amber-500/30 hover:border-amber-500/60',
    icon: Users,
  },
  {
    role: 'VOLUNTEER',
    title: 'Frontline Volunteer',
    badge: 'Rapid Rescue Swimmer',
    demoEmail: 'volunteer@reliefgrid.bd',
    demoPassword: 'Volunteer@123',
    user: DEFAULT_USERS.VOLUNTEER,
    desc: 'Swift-water boat rescue, frontline first aid, and community ration distribution.',
    color: 'text-emerald-400',
    bg: 'bg-emerald-950/30 hover:bg-emerald-900/40',
    border: 'border-emerald-500/30 hover:border-emerald-500/60',
    icon: HeartHandshake,
  },
];

export default function LoginPage() {
  const router = useRouter();
  const { login, demoLogin } = useAuth();
  const { currentRole, setAuthSession } = useReliefStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [demoLoadingRole, setDemoLoadingRole] = useState<Role | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Fill pre-seeded credentials for rapid testing
  const handleAutoFill = (roleEmail: string, rolePass: string) => {
    setEmail(roleEmail);
    setPassword(rolePass);
    setErrorMessage(null);
  };

  // One-click demo login: authenticates via POST /api/auth/login (or registers if unseeded),
  // persists real JWT token + user to localStorage and reliefStore, then redirects to /dashboard.
  const handleDemoLogin = async (item: DemoRoleConfig) => {
    setErrorMessage(null);
    setDemoLoadingRole(item.role);

    try {
      const res = await demoLogin({
        name: item.user.name,
        email: item.demoEmail,
        password: item.demoPassword,
        role: item.role,
        organizationId: item.organizationId,
        district: item.user.district,
        phone: item.user.phone,
      });

      if (res.success && res.token && res.user) {
        setAuthSession(res.user, res.token);
        router.push('/dashboard');
      } else {
        setErrorMessage(
          res.message || `Demo authentication failed for ${item.title}.`
        );
        setDemoLoadingRole(null);
      }
    } catch (err) {
      console.error('Demo login error:', err);
      setErrorMessage('Unable to reach backend authentication server.');
      setDemoLoadingRole(null);
    }
  };

  // Standard API Login
  const handleStandardSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setErrorMessage('Please enter your official email address.');
      return;
    }

    if (!password) {
      setErrorMessage('Please enter your password.');
      return;
    }

    setIsLoading(true);

    try {
      const res = await login(cleanEmail, password);

      if (res.success && res.token && res.user) {
        setAuthSession(res.user, res.token);
        router.push('/dashboard');
      } else {
        setErrorMessage(
          res.message || 'Authentication failed. Please check your credentials.'
        );
        setIsLoading(false);
      }
    } catch (err) {
      console.error('Login submit error:', err);
      setErrorMessage('An unexpected error occurred during login. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 flex flex-col justify-center items-center bg-slate-950 text-slate-100">
      {/* Background radial glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(220,38,38,0.12),transparent_70%)] pointer-events-none" />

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
            Disaster Operations Portal Login
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto">
            Access the national crisis coordination command. Sign in with verified responder credentials
            or select a pre-authorized demo role below.
          </p>
        </div>

        {/* ===================================================================
            SECTION 1: STANDARD EMAIL & PASSWORD FORM (Connected to API)
        =================================================================== */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl backdrop-blur-md">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-red-400" />
              <h2 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                Verified Responder Sign In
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
                <span className="font-semibold text-white">Authentication Notice: </span>
                <span>{errorMessage}</span>
              </div>
            </div>
          )}

          <form onSubmit={handleStandardSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Email Address */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Official Email Address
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
                    placeholder="coordinator@reliefgrid.bd"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-all font-mono"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Secure Password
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
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-all font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Quick Auto-Fill Pre-Seeded Credentials */}
            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1.5 text-slate-400">
                <KeyRound className="w-3.5 h-3.5 text-amber-400" />
                <span className="font-semibold text-slate-300">Quick Test Credentials:</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleAutoFill('coordinator@reliefgrid.bd', 'Coordinator@123')}
                  className="px-2.5 py-1 rounded-lg bg-blue-950/60 hover:bg-blue-900/60 border border-blue-500/40 text-[11px] font-mono text-blue-300 transition-colors"
                >
                  Coordinator
                </button>
                <button
                  type="button"
                  onClick={() => handleAutoFill('admin@reliefgrid.bd', 'Admin@123')}
                  className="px-2.5 py-1 rounded-lg bg-red-950/60 hover:bg-red-900/60 border border-red-500/40 text-[11px] font-mono text-red-300 transition-colors"
                >
                  Admin
                </button>
                <button
                  type="button"
                  onClick={() => handleAutoFill('organization@reliefgrid.bd', 'Organization@123')}
                  className="px-2.5 py-1 rounded-lg bg-purple-950/60 hover:bg-purple-900/60 border border-purple-500/40 text-[11px] font-mono text-purple-300 transition-colors"
                >
                  Organization
                </button>
                <button
                  type="button"
                  onClick={() => handleAutoFill('shelter@reliefgrid.bd', 'Shelter@123')}
                  className="px-2.5 py-1 rounded-lg bg-amber-950/60 hover:bg-amber-900/60 border border-amber-500/40 text-[11px] font-mono text-amber-300 transition-colors"
                >
                  Shelter
                </button>
                <button
                  type="button"
                  onClick={() => handleAutoFill('volunteer@reliefgrid.bd', 'Volunteer@123')}
                  className="px-2.5 py-1 rounded-lg bg-emerald-950/60 hover:bg-emerald-900/60 border border-emerald-500/40 text-[11px] font-mono text-emerald-300 transition-colors"
                >
                  Volunteer
                </button>
              </div>
            </div>

            {/* Remember Me & Helpline */}
            <div className="flex items-center justify-between text-xs text-slate-400">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded bg-slate-950 border-slate-700 text-red-600 focus:ring-red-500"
                />
                <span>Keep session active during disaster operations</span>
              </label>
              <a
                href="tel:1090"
                className="text-red-400 hover:text-red-300 transition-colors flex items-center gap-1 font-mono"
              >
                <PhoneCall className="w-3 h-3" />
                Helpline: 1090
              </a>
            </div>

            {/* Submit Button with Loading Spinner */}
            <button
              type="submit"
              disabled={isLoading || demoLoadingRole !== null}
              className="w-full py-2.5 px-4 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-950/50 transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>Authenticating with Command Grid...</span>
                </>
              ) : (
                <>
                  <UserCheck className="w-4 h-4" />
                  <span>Sign In to ReliefGrid Command Center</span>
                </>
              )}
            </button>
          </form>

          {/* Toggle link to Register */}
          <div className="mt-4 pt-4 border-t border-slate-800 text-center text-xs text-slate-400">
            Don&apos;t have an operational account yet?{' '}
            <Link href="/register" className="font-semibold text-red-400 hover:text-red-300 underline">
              Register for ReliefGrid Command
            </Link>
          </div>
        </div>

        {/* ===================================================================
            SECTION 2: ONE-CLICK DEMO LOGIN (All 5 Roles via JWT API)
        =================================================================== */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl backdrop-blur-md">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
              <h2 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                One-Click Instant Demo Login
              </h2>
            </div>
            <span className="text-[11px] font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-800/50 px-2 py-0.5 rounded-full">
              JWT Backend Authenticated
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {DEMO_ROLES.map((item) => {
              const Icon = item.icon;
              const isCurrent = currentRole === item.role;
              const isRoleLoading = demoLoadingRole === item.role;

              return (
                <button
                  key={item.role}
                  type="button"
                  disabled={demoLoadingRole !== null || isLoading}
                  onClick={() => handleDemoLogin(item)}
                  className={`p-3.5 rounded-xl border text-left transition-all flex flex-col justify-between group disabled:opacity-60 ${item.bg} ${item.border} ${
                    isCurrent ? 'ring-1 ring-red-500 shadow-md shadow-red-950/30' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className={`p-1.5 rounded-lg bg-slate-900/60 ${item.color}`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="font-bold text-white text-xs">{item.title}</div>
                          <div className="text-[10px] text-slate-400 font-mono">{item.badge}</div>
                        </div>
                      </div>
                      {isCurrent && (
                        <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-red-600 text-white">
                          ACTIVE
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed mb-3 line-clamp-2">
                      {item.desc}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between text-xs font-semibold text-white group-hover:text-red-400 transition-colors">
                    {isRoleLoading ? (
                      <>
                        <span>Signing in...</span>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      </>
                    ) : (
                      <>
                        <span>Enter as {item.user.name.split(' ')[0]}</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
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
