'use client';

import React, { useState, useMemo } from 'react';
import { useReliefStore } from '@/store/reliefStore';
import {
  Role,
  User,
  Organization,
  ROLE_PERMISSIONS,
  Permission,
  DEFAULT_USERS,
} from '@/lib/types';
import {
  Users,
  Building2,
  ShieldAlert,
  ShieldCheck,
  Search,
  Filter,
  UserPlus,
  Phone,
  Mail,
  MapPin,
  CheckCircle2,
  XCircle,
  KeyRound,
  ExternalLink,
  ChevronRight,
  Shield,
  BadgeAlert,
  ArrowRightLeft,
  X,
} from 'lucide-react';

export default function UsersAndOrganizationsPage() {
  const {
    currentRole,
    currentUser,
    switchRole,
    setCurrentUser,
    organizations,
    hasPermission,
  } = useReliefStore();

  const [activeTab, setActiveTab] = useState<'responders' | 'organizations' | 'matrix'>('responders');
  const [selectedRoleFilter, setSelectedRoleFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isInviteModalOpen, setIsInviteModalOpen] = useState<boolean>(false);

  // Invite modal form state
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPhone, setNewUserPhone] = useState('+8801');
  const [newUserRole, setNewUserRole] = useState<Role>('VOLUNTEER');
  const [newUserDistrict, setNewUserDistrict] = useState('Sylhet');
  const [newUserOrgId, setNewUserOrgId] = useState('');
  const [inviteSuccessMsg, setInviteSuccessMsg] = useState('');

  // Built-in demonstration directory of emergency responders across Bangladesh
  const [userList, setUserList] = useState<User[]>([
    DEFAULT_USERS.ADMIN,
    DEFAULT_USERS.COORDINATOR,
    DEFAULT_USERS.ORGANIZATION,
    DEFAULT_USERS.SHELTER_MANAGER,
    DEFAULT_USERS.VOLUNTEER,
    {
      id: 'user-coord-02',
      name: 'Mohammad Rafiqul Alam',
      email: 'rafiqul.coord@modmr.gov.bd',
      role: 'COORDINATOR',
      phone: '+8801711000006',
      district: 'Sunamganj',
      badge: 'District Relief Controller (Sunamganj)',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80',
    },
    {
      id: 'user-org-02',
      name: 'Tahmina Begum',
      email: 'tahmina.cpp@disasterprep.gov.bd',
      role: 'ORGANIZATION',
      phone: '+8801711000007',
      district: 'Cox\'s Bazar',
      organizationId: 'org-cpp-02',
      badge: 'Coastal Cyclone Operations Lead',
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=120&auto=format&fit=crop&q=80',
    },
    {
      id: 'user-shelter-02',
      name: 'Abdur Rahim Master',
      email: 'rahim.shelter@reliefgrid.org.bd',
      role: 'SHELTER_MANAGER',
      phone: '+8801711000008',
      district: 'Kurigram',
      shelterId: 'shelter-kuri-01',
      badge: 'Headmaster & Safe-Haven Lead',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&auto=format&fit=crop&q=80',
    },
    {
      id: 'user-vol-02',
      name: 'Farzana Yesmin',
      email: 'farzana.rescue@redcrescent.org.bd',
      role: 'VOLUNTEER',
      phone: '+8801711000009',
      district: 'Bandarban',
      badge: 'Hilly Search & Rescue Paramedic',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80',
    },
  ]);

  // Filtered responders list
  const filteredUsers = useMemo(() => {
    return userList.filter((u) => {
      if (selectedRoleFilter !== 'ALL' && u.role !== selectedRoleFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesName = u.name.toLowerCase().includes(query);
        const matchesEmail = u.email.toLowerCase().includes(query);
        const matchesPhone = u.phone.toLowerCase().includes(query);
        const matchesDistrict = (u.district || '').toLowerCase().includes(query);
        const matchesBadge = (u.badge || '').toLowerCase().includes(query);
        if (!matchesName && !matchesEmail && !matchesPhone && !matchesDistrict && !matchesBadge) {
          return false;
        }
      }
      return true;
    });
  }, [userList, selectedRoleFilter, searchQuery]);

  // Switch session into target user
  const handleSimulateUser = (user: User) => {
    switchRole(user.role);
    setCurrentUser(user);
  };

  // Add new responder
  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName.trim() || !newUserEmail.trim()) return;

    const created: User = {
      id: `user-${Date.now()}`,
      name: newUserName.trim(),
      email: newUserEmail.trim(),
      phone: newUserPhone.trim(),
      role: newUserRole,
      district: newUserDistrict,
      organizationId: newUserOrgId || undefined,
      badge: `${newUserRole} Field Responder`,
      avatar: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&auto=format&fit=crop&q=80`,
    };

    setUserList((prev) => [created, ...prev]);
    setInviteSuccessMsg(`Successfully registered ${created.name} (${created.role})!`);
    setNewUserName('');
    setNewUserEmail('');
    setNewUserPhone('+8801');
    setTimeout(() => {
      setInviteSuccessMsg('');
      setIsInviteModalOpen(false);
    }, 1500);
  };

  // List of all permissions to render matrix
  const allPermissions: { key: Permission; label: string; group: string }[] = [
    { key: 'manage_users', label: 'User & Agency Management', group: 'Administration' },
    { key: 'manage_system_settings', label: 'System Diagnostics & Configuration', group: 'Administration' },
    { key: 'create_incident', label: 'Report Field Incident', group: 'Incidents' },
    { key: 'verify_incident', label: 'Verify Incident Authenticity', group: 'Incidents' },
    { key: 'update_incident_status', label: 'Update Incident Life-cycle', group: 'Incidents' },
    { key: 'assign_teams', label: 'Dispatch Flotilla / Teams', group: 'Teams' },
    { key: 'create_emergency_request', label: 'Create Relief Request', group: 'Requests' },
    { key: 'update_emergency_request', label: 'Review & Prioritize Requests', group: 'Requests' },
    { key: 'manage_resources', label: 'Add Stock & Inventory Control', group: 'Logistics' },
    { key: 'allocate_resources', label: 'Authorize Resource Allocation', group: 'Logistics' },
    { key: 'cancel_allocations', label: 'Recall & Cancel Dispatches', group: 'Logistics' },
    { key: 'manage_shelters', label: 'Create & Edit Shelters', group: 'Shelters' },
    { key: 'update_shelter_occupancy', label: 'Update Occupancy Counts', group: 'Shelters' },
    { key: 'admit_evacuees', label: 'Admit Displaced Evacuees', group: 'Shelters' },
    { key: 'manage_teams', label: 'Organize Tactical Units', group: 'Teams' },
    { key: 'create_task', label: 'Create Volunteer Tasks', group: 'Volunteers' },
    { key: 'assign_task', label: 'Assign Tasks to Personnel', group: 'Volunteers' },
    { key: 'accept_task', label: 'Accept Volunteer Tasks', group: 'Volunteers' },
    { key: 'update_task_status', label: 'Complete / Update Task Progress', group: 'Volunteers' },
    { key: 'view_analytics', label: 'View National Analytics', group: 'Intelligence' },
    { key: 'export_reports', label: 'Export Audit CSV / JSON', group: 'Intelligence' },
  ];

  const rolesList: Role[] = ['ADMIN', 'COORDINATOR', 'ORGANIZATION', 'SHELTER_MANAGER', 'VOLUNTEER'];

  return (
    <div className="space-y-6">
      {/* Header & Role Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-emerald-100 text-emerald-800 rounded-lg">
              <Users className="w-5 h-5 text-emerald-700" />
            </span>
            <h1 className="text-2xl font-bold text-slate-900">Personnel & Agency Registry</h1>
          </div>
          <p className="text-sm text-slate-600 mt-1">
            Humanitarian roster, partner NGO affiliations, operational credentials, and granular RBAC authorization matrix.
          </p>
        </div>

        {/* Action button */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsInviteModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 transition-colors shadow-sm"
          >
            <UserPlus className="w-4 h-4" />
            Register Responder
          </button>
        </div>
      </div>

      {/* Admin Privilege Banner */}
      {currentRole !== 'ADMIN' && (
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-between gap-3 text-xs text-amber-900">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              You are currently operating in <strong>{currentRole}</strong> mode. Full administrative user provisioning requires <strong>ADMIN</strong> clearance.
            </span>
          </div>
          <button
            onClick={() => switchRole('ADMIN')}
            className="shrink-0 px-2.5 py-1 bg-amber-600 text-white font-semibold rounded hover:bg-amber-700 transition-colors"
          >
            Switch to Admin
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-200">
        <button
          onClick={() => setActiveTab('responders')}
          className={`py-2.5 px-4 text-xs font-bold border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'responders'
              ? 'border-emerald-600 text-emerald-800 bg-emerald-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Users className="w-4 h-4" />
          Field Responders ({userList.length})
        </button>
        <button
          onClick={() => setActiveTab('organizations')}
          className={`py-2.5 px-4 text-xs font-bold border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'organizations'
              ? 'border-emerald-600 text-emerald-800 bg-emerald-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Building2 className="w-4 h-4" />
          Partner Organizations ({organizations.length})
        </button>
        <button
          onClick={() => setActiveTab('matrix')}
          className={`py-2.5 px-4 text-xs font-bold border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'matrix'
              ? 'border-emerald-600 text-emerald-800 bg-emerald-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <KeyRound className="w-4 h-4" />
          Role RBAC Permissions Matrix
        </button>
      </div>

      {/* TAB 1: FIELD RESPONDERS DIRECTORY */}
      {activeTab === 'responders' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by name, district, badge..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800"
              />
            </div>

            {/* Role Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
              <button
                onClick={() => setSelectedRoleFilter('ALL')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg border transition-colors ${
                  selectedRoleFilter === 'ALL'
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                All Roles
              </button>
              {rolesList.map((r) => (
                <button
                  key={r}
                  onClick={() => setSelectedRoleFilter(r)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-lg border transition-colors ${
                    selectedRoleFilter === r
                      ? 'bg-emerald-700 text-white border-emerald-700'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {r.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          {/* User Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredUsers.map((user) => {
              const isCurrentSessionUser = currentUser.id === user.id;

              return (
                <div
                  key={user.id}
                  className={`bg-white rounded-xl p-4 border transition-all shadow-sm flex flex-col justify-between ${
                    isCurrentSessionUser
                      ? 'border-emerald-500 ring-2 ring-emerald-500/20 bg-emerald-50/20'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={user.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&auto=format&fit=crop&q=80'}
                          alt={user.name}
                          className="w-11 h-11 rounded-full object-cover border-2 border-white shadow-xs shrink-0"
                        />
                        <div>
                          <h4 className="font-bold text-sm text-slate-900 leading-snug">{user.name}</h4>
                          <span
                            className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded uppercase mt-0.5 ${
                              user.role === 'ADMIN'
                                ? 'bg-purple-100 text-purple-800'
                                : user.role === 'COORDINATOR'
                                ? 'bg-blue-100 text-blue-800'
                                : user.role === 'ORGANIZATION'
                                ? 'bg-amber-100 text-amber-800'
                                : user.role === 'SHELTER_MANAGER'
                                ? 'bg-teal-100 text-teal-800'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {user.role.replace('_', ' ')}
                          </span>
                        </div>
                      </div>

                      {isCurrentSessionUser && (
                        <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-600 text-white rounded-full flex items-center gap-1 shrink-0">
                          Active You
                        </span>
                      )}
                    </div>

                    <p className="text-xs font-medium text-slate-600 line-clamp-1 mb-2">
                      {user.badge || 'Emergency Relief Officer'}
                    </p>

                    <div className="space-y-1 text-xs text-slate-500 pt-2 border-t border-slate-100">
                      <p className="flex items-center gap-1.5 line-clamp-1">
                        <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{user.email}</span>
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="font-mono">{user.phone}</span>
                      </p>
                      <p className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{user.district || 'National Operations HQ'}</span>
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400 font-mono">ID: {user.id.slice(0, 14)}</span>
                    <button
                      onClick={() => handleSimulateUser(user)}
                      className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded transition-colors ${
                        isCurrentSessionUser
                          ? 'text-emerald-700 bg-emerald-100 cursor-default'
                          : 'text-slate-700 bg-slate-100 hover:bg-emerald-700 hover:text-white'
                      }`}
                    >
                      <ArrowRightLeft className="w-3 h-3" />
                      {isCurrentSessionUser ? 'Currently Active' : 'Switch to this User'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: PARTNER ORGANIZATIONS */}
      {activeTab === 'organizations' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {organizations.map((org) => (
            <div
              key={org.id}
              className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between hover:border-slate-300 transition-all"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700 font-black text-sm shrink-0 border border-slate-200">
                      {org.code || org.name.slice(0, 3)}
                    </div>
                    <div>
                      <h4 className="font-bold text-base text-slate-900 leading-snug">{org.name}</h4>
                      <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 uppercase mt-0.5">
                        {org.type}
                      </span>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 shrink-0">
                    Active Partner
                  </span>
                </div>

                <p className="text-xs text-slate-600 line-clamp-2 mt-2">{org.address}</p>

                <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 mt-4 p-3 bg-slate-50 rounded-lg border border-slate-100">
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">Headquarters</span>
                    <span className="font-semibold text-slate-800">{org.headquarters?.district || org.district || 'Dhaka, Bangladesh'}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">Hotline</span>
                    <span className="font-mono font-semibold text-slate-800">{org.contactPhone}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">Focal Lead</span>
                    <span className="font-semibold text-slate-800">{org.contactPerson}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">Active Personnel</span>
                    <span className="font-semibold text-slate-800">
                      {org.activePersonnel ? `${org.activePersonnel} Responders` : 'Nationwide'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-400 font-mono">{org.contactEmail}</span>
                <span className="text-emerald-700 font-semibold flex items-center gap-1">
                  Verified Entity <ShieldCheck className="w-4 h-4 text-emerald-600" />
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: ROLE PERMISSIONS MATRIX */}
      {activeTab === 'matrix' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-200 bg-slate-50/80 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm text-slate-900">Role-Based Access Control (RBAC) Specification</h3>
              <p className="text-xs text-slate-500 mt-0.5">Formal capability boundaries implemented across all 5 operational roles</p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 bg-slate-900 text-white rounded">
              21 Permission Nodes
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-100/90 text-slate-700 uppercase font-bold text-[11px] border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Permission Capability</th>
                  <th className="px-4 py-3">Domain</th>
                  {rolesList.map((r) => (
                    <th key={r} className="px-3 py-3 text-center">
                      <span className="block text-[10px] text-slate-500 font-normal">Role</span>
                      {r.replace('_', ' ')}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {allPermissions.map((perm) => (
                  <tr key={perm.key} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-2.5 font-semibold text-slate-800">{perm.label}</td>
                    <td className="px-4 py-2.5">
                      <span className="text-[10px] font-semibold text-slate-500 px-2 py-0.5 rounded bg-slate-100">
                        {perm.group}
                      </span>
                    </td>
                    {rolesList.map((role) => {
                      const allowed = ROLE_PERMISSIONS[role].includes(perm.key);
                      return (
                        <td key={role} className="px-3 py-2.5 text-center">
                          {allowed ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 mx-auto" />
                          ) : (
                            <span className="text-slate-300 font-bold block">-</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL: REGISTER / INVITE RESPONDER */}
      {isInviteModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-emerald-700" />
                <h3 className="font-bold text-slate-900 text-sm">Register Emergency Field Personnel</h3>
              </div>
              <button
                onClick={() => setIsInviteModalOpen(false)}
                className="p-1 rounded text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleInviteSubmit} className="p-5 space-y-4 text-xs">
              {inviteSuccessMsg && (
                <div className="p-3 bg-emerald-50 text-emerald-800 rounded-lg border border-emerald-200 font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  {inviteSuccessMsg}
                </div>
              )}

              <div>
                <label className="block font-bold text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Lieutenant Fahim Anowar"
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Official Email *</label>
                  <input
                    type="email"
                    required
                    placeholder="fahim.ops@reliefgrid.org.bd"
                    value={newUserEmail}
                    onChange={(e) => setNewUserEmail(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Mobile Hotline *</label>
                  <input
                    type="text"
                    required
                    value={newUserPhone}
                    onChange={(e) => setNewUserPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Assigned Operational Role *</label>
                  <select
                    value={newUserRole}
                    onChange={(e) => setNewUserRole(e.target.value as Role)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800 font-medium"
                  >
                    <option value="VOLUNTEER">VOLUNTEER</option>
                    <option value="SHELTER_MANAGER">SHELTER_MANAGER</option>
                    <option value="ORGANIZATION">ORGANIZATION</option>
                    <option value="COORDINATOR">COORDINATOR</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">District Post *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sylhet, Sunamganj"
                    value={newUserDistrict}
                    onChange={(e) => setNewUserDistrict(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Affiliated Organization (Optional)</label>
                <select
                  value={newUserOrgId}
                  onChange={(e) => setNewUserOrgId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800"
                >
                  <option value="">Direct Government / Independent Volunteer</option>
                  {organizations.map((org) => (
                    <option key={org.id} value={org.id}>
                      {org.name} ({org.code})
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsInviteModalOpen(false)}
                  className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 transition-colors shadow-sm"
                >
                  Save & Provision Access
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
