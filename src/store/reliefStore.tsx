'use client';

/**
 * ReliefGrid - Central Client-Side Reactive State Store
 * Implemented with React Context + TypeScript.
 *
 * Core Capabilities:
 * 1. Role-based switching ('ADMIN' | 'COORDINATOR' | 'ORGANIZATION' | 'VOLUNTEER' | 'SHELTER_MANAGER')
 * 2. Granular permission checking helpers
 * 3. Strict Resource Allocation Validation (prevents over-allocation, updates stock & status)
 * 4. Strict Shelter Occupancy Validation (prevents exceeding maximum capacity, updates spaces & status)
 * 5. Incident, Emergency Request, Task, and Activity Log life-cycle management
 */

import React, {
  createContext,
  useContext,
  useState,
  useMemo,
  useCallback,
  useEffect,
  useRef,
  ReactNode,
} from 'react';
import {
  ActivityLog,
  DEFAULT_USERS,
  EmergencyRequest,
  Incident,
  IncidentStatus,
  LocationInfo,
  Organization,
  Permission,
  RequestStatus,
  Resource,
  ResourceAllocation,
  ResourceCategory,
  ResourceStatus,
  Role,
  ROLE_PERMISSIONS,
  Shelter,
  ShelterStatus,
  ShelterType,
  TaskStatus,
  Team,
  User,
  Volunteer,
  VolunteerTask,
} from '../lib/types';
import {
  calculateEmergencyRequestPriority,
  calculateIncidentPriority,
} from '../lib/priority';
import { getInitialSeedData, SeedData } from '../lib/seedData';
import {
  authApi,
  incidentsApi,
  allocationsApi,
  sheltersApi,
  suppliesApi,
  requestsApi,
  getStoredToken,
  setStoredToken,
  setStoredUser,
  clearAuthStorage,
  subscribeAuthCleared,
  BackendUser,
} from '../lib/api';

// ============================================================================
// STORE METHOD SIGNATURES & INTERFACES
// ============================================================================

export interface AllocateResourceInput {
  resourceId: string;
  quantity: number;
  allocatedTo: string;
  emergencyRequestId?: string;
  incidentId?: string;
  shelterId?: string;
  transportMode?: 'BOAT' | 'TRUCK' | 'HELICOPTER' | 'ON_FOOT';
  driverOrContactPhone?: string;
  notes?: string;
}

export interface AllocationResult {
  success: boolean;
  error?: string;
  allocation?: ResourceAllocation;
  updatedResource?: Resource;
}

export interface ShelterOccupancyResult {
  success: boolean;
  error?: string;
  shelter?: Shelter;
}

export interface CreateIncidentInput {
  title: string;
  description: string;
  type: Incident['type'];
  severity: Incident['severity'];
  location: LocationInfo;
  affectedPeopleCount: number;
  displacedCount: number;
  casualtiesCount?: number;
  injuredCount?: number;
  reporterPhone?: string;
  tags?: string[];
  waterLevelMeters?: number;
}

export interface CreateEmergencyRequestInput {
  incidentId?: string;
  requesterName: string;
  requesterPhone: string;
  alternativePhone?: string;
  location: LocationInfo;
  affectedPeopleCount: number;
  infantsCount?: number;
  elderlyCount?: number;
  pregnantWomenCount?: number;
  category: EmergencyRequest['category'];
  details: string;
  urgency: EmergencyRequest['urgency'];
  severity: EmergencyRequest['severity'];
  notes?: string;
}

export interface CreateTaskInput {
  title: string;
  description: string;
  incidentId?: string;
  shelterId?: string;
  emergencyRequestId?: string;
  assignedVolunteerIds: string[];
  assignedTeamId?: string;
  priority: VolunteerTask['priority'];
  location: LocationInfo;
  dueDate?: string;
  requiredSkills: string[];
}

export interface DashboardStats {
  totalIncidents: number;
  activeIncidents: number;
  totalAffected: number;
  totalDisplaced: number;
  criticalRequestsCount: number;
  pendingRequestsCount: number;
  totalShelters: number;
  totalShelterCapacity: number;
  totalShelterOccupancy: number;
  overallOccupancyRate: number; // Percentage (e.g. 74.2)
  totalResourcesCount: number;
  availableResourcesCount: number;
  exhaustedResourcesCount: number;
  activeVolunteersCount: number;
  deployedTeamsCount: number;
}

// ============================================================================
// CONTEXT VALUE CONTRACT
// ============================================================================

export interface ReliefContextType {
  // 1. Role & Identity Management
  currentRole: Role;
  currentUser: User;
  authToken: string | null;
  isAuthenticated: boolean;
  switchRole: (role: Role) => void;
  setCurrentUser: (user: User) => void;
  setAuthSession: (user: BackendUser | User, token: string) => void;
  logout: () => void;

  // 2. Permission Helpers
  hasPermission: (permission: Permission) => boolean;
  permissions: Record<Permission, boolean>;
  canAllocateResources: boolean;
  canManageShelters: boolean;
  canUpdateShelterOccupancy: boolean;
  canVerifyIncidents: boolean;
  canAssignTeams: boolean;
  canCreateEmergencyRequest: boolean;
  canManageResources: boolean;
  canManageTasks: boolean;
  canAcceptTasks: boolean;
  canViewAnalytics: boolean;

  // 3. State Collections
  organizations: Organization[];
  incidents: Incident[];
  emergencyRequests: EmergencyRequest[];
  resources: Resource[];
  resourceAllocations: ResourceAllocation[];
  shelters: Shelter[];
  teams: Team[];
  volunteers: Volunteer[];
  tasks: VolunteerTask[];
  activityLogs: ActivityLog[];

  // 4. Resource Allocation & Stock Methods
  allocateResource: (input: AllocateResourceInput) => AllocationResult;
  cancelAllocation: (allocationId: string, reason?: string) => { success: boolean; error?: string };
  addResource: (
    resourceData: Omit<Resource, 'id' | 'allocatedQuantity' | 'availableQuantity' | 'createdAt' | 'updatedAt'>
  ) => { success: boolean; error?: string; resource?: Resource };

  // 5. Shelter Occupancy Methods (Capacity Protected)
  updateShelterOccupancy: (shelterId: string, newOccupancy: number) => ShelterOccupancyResult;
  admitEvacuees: (shelterId: string, count: number, notes?: string) => ShelterOccupancyResult;
  dischargeEvacuees: (shelterId: string, count: number, notes?: string) => ShelterOccupancyResult;
  addShelter: (
    shelterData: Omit<Shelter, 'id' | 'availableSpace' | 'status' | 'createdAt' | 'updatedAt'>
  ) => { success: boolean; error?: string; shelter?: Shelter };

  // 6. Incident Life-cycle
  createIncident: (input: CreateIncidentInput) => Incident;
  updateIncidentStatus: (incidentId: string, status: IncidentStatus) => void;
  assignTeamToIncident: (incidentId: string, teamId: string) => void;

  // 7. Emergency Request Life-cycle
  createEmergencyRequest: (input: CreateEmergencyRequestInput) => EmergencyRequest;
  updateRequestStatus: (requestId: string, status: RequestStatus) => void;

  // 8. Volunteer Tasks Life-cycle
  createTask: (input: CreateTaskInput) => VolunteerTask;
  updateTaskStatus: (taskId: string, status: TaskStatus) => void;
  assignVolunteerToTask: (taskId: string, volunteerId: string) => void;

  // 9. Aggregates & System Actions
  stats: DashboardStats;
  resetToSeedData: () => void;
}

// ============================================================================
// CONTEXT CREATION
// ============================================================================

const ReliefContext = createContext<ReliefContextType | undefined>(undefined);

// ============================================================================
// CONTEXT PROVIDER COMPONENT
// ============================================================================

export interface ReliefProviderProps {
  children: ReactNode;
  initialRole?: Role;
  initialSeed?: SeedData;
}

export function ReliefProvider({
  children,
  initialRole = 'COORDINATOR',
  initialSeed,
}: ReliefProviderProps) {
  // Initialize state once with deterministic seed data
  const seed = useMemo(() => initialSeed || getInitialSeedData(), [initialSeed]);

  // Identity & Role state
  const [currentRole, setCurrentRole] = useState<Role>(initialRole);
  const [currentUser, setCurrentUser] = useState<User>(DEFAULT_USERS[initialRole]);
  const [authToken, setAuthToken] = useState<string | null>(null);

  const normalizeUser = useCallback(
    (rawUser: BackendUser | User): { role: Role; user: User } => {
      const upperRole = String(rawUser.role || initialRole).toUpperCase() as Role;
      const validRole: Role = upperRole in DEFAULT_USERS ? upperRole : initialRole;
      const fallbackUser = DEFAULT_USERS[validRole];

      return {
        role: validRole,
        user: {
          id: rawUser.id || fallbackUser.id,
          name: rawUser.name || fallbackUser.name,
          email: rawUser.email || fallbackUser.email,
          role: validRole,
          phone: rawUser.phone || fallbackUser.phone,
          organizationId: rawUser.organizationId || fallbackUser.organizationId,
          district: rawUser.district || fallbackUser.district,
          badge: (rawUser as User).badge || fallbackUser.badge,
          avatar: (rawUser as User).avatar || fallbackUser.avatar,
        },
      };
    },
    [initialRole]
  );

  const setAuthSession = useCallback(
    (rawUser: BackendUser | User, token: string) => {
      const { role, user } = normalizeUser(rawUser);
      setAuthToken(token);
      setCurrentRole(role);
      setCurrentUser(user);
      setStoredToken(token);
      setStoredUser(user);
      try {
        if (typeof window !== 'undefined') {
          localStorage.setItem('reliefgrid_role', role);
        }
      } catch {}
    },
    [normalizeUser]
  );

  const logout = useCallback(() => {
    clearAuthStorage();
    setAuthToken(null);
    setCurrentRole(initialRole);
    setCurrentUser(DEFAULT_USERS[initialRole]);
  }, [initialRole]);

  // Listen for 401 or external logout clearing auth storage
  useEffect(() => {
    return subscribeAuthCleared(() => {
      setAuthToken(null);
      setCurrentRole(initialRole);
      setCurrentUser(DEFAULT_USERS[initialRole]);
    });
  }, [initialRole]);

  // Main Domain State
  const [organizations, setOrganizations] = useState<Organization[]>(seed.organizations);
  const [incidents, setIncidents] = useState<Incident[]>(seed.incidents);
  const [emergencyRequests, setEmergencyRequests] = useState<EmergencyRequest[]>(seed.emergencyRequests);
  const [resources, setResources] = useState<Resource[]>(seed.resources);
  const [resourceAllocations, setResourceAllocations] = useState<ResourceAllocation[]>(seed.resourceAllocations);
  const [shelters, setShelters] = useState<Shelter[]>(seed.shelters);
  const [teams, setTeams] = useState<Team[]>(seed.teams);
  const [volunteers, setVolunteers] = useState<Volunteer[]>(seed.volunteers);
  const [tasks, setTasks] = useState<VolunteerTask[]>(seed.volunteerTasks);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>(seed.activityLogs);

  // --------------------------------------------------------------------------
  // Hydrate client-only or persisted localStorage state AFTER initial mount
  // Ensures initial SSR and initial client hydration use identical seed (31 active incidents)
  // --------------------------------------------------------------------------
  useEffect(() => {
    try {
      if (typeof window === 'undefined') return;

      const STORAGE_VERSION = 'reliefgrid_v3_15_critical';
      const currentVer = localStorage.getItem('reliefgrid_storage_version');
      if (currentVer !== STORAGE_VERSION) {
        // Clear any stale legacy localStorage items from previous test runs
        localStorage.removeItem('reliefgrid_incidents');
        localStorage.removeItem('reliefgrid_requests');
        localStorage.removeItem('reliefgrid_resources');
        localStorage.removeItem('reliefgrid_shelters');
        localStorage.removeItem('reliefgrid_role');
        localStorage.setItem('reliefgrid_storage_version', STORAGE_VERSION);
        return;
      }

      const storedIncidents = localStorage.getItem('reliefgrid_incidents');
      if (storedIncidents) {
        const parsed = JSON.parse(storedIncidents);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setIncidents(parsed);
        }
      }
      const storedRequests = localStorage.getItem('reliefgrid_requests');
      if (storedRequests) {
        const parsed = JSON.parse(storedRequests);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setEmergencyRequests(parsed);
        }
      }
      const storedResources = localStorage.getItem('reliefgrid_resources');
      if (storedResources) {
        const parsed = JSON.parse(storedResources);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setResources(parsed);
        }
      }
      const storedShelters = localStorage.getItem('reliefgrid_shelters');
      if (storedShelters) {
        const parsed = JSON.parse(storedShelters);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setShelters(parsed);
        }
      }
      const storedRole = localStorage.getItem('reliefgrid_role');
      if (storedRole && storedRole in DEFAULT_USERS) {
        const role = storedRole as Role;
        setCurrentRole(role);
        setCurrentUser(DEFAULT_USERS[role]);
      }
    } catch {
      // LocalStorage access may fail in private browsing; ignore gracefully
    }
  }, []);

  // Restore authenticated session and role from Express backend via GET /api/auth/me
  useEffect(() => {
    let active = true;
    const token = getStoredToken();
    if (!token) return;

    authApi
      .me(token)
      .then((res) => {
        if (!active) return;
        if (res.ok && res.data.success && res.data.user) {
          const { role, user } = normalizeUser(res.data.user);
          setAuthToken(token);
          setCurrentRole(role);
          setCurrentUser(user);
          setStoredUser(user);
          try {
            localStorage.setItem('reliefgrid_role', role);
          } catch {}
        } else if (res.status === 401) {
          clearAuthStorage();
          setAuthToken(null);
          setCurrentRole(initialRole);
          setCurrentUser(DEFAULT_USERS[initialRole]);
        }
      })
      .catch(() => {
        // Keep local UI operational if backend is temporarily offline
      });

    return () => {
      active = false;
    };
  }, [normalizeUser, initialRole]);

  // Sync state changes to localStorage strictly after initial mount
  const isInitialMount = useRef(true);
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem('reliefgrid_incidents', JSON.stringify(incidents));
        localStorage.setItem('reliefgrid_requests', JSON.stringify(emergencyRequests));
        localStorage.setItem('reliefgrid_resources', JSON.stringify(resources));
        localStorage.setItem('reliefgrid_shelters', JSON.stringify(shelters));
        localStorage.setItem('reliefgrid_role', currentRole);
      }
    } catch {
      // Ignore quota/access errors
    }
  }, [incidents, emergencyRequests, resources, shelters, currentRole]);

  // --------------------------------------------------------------------------
  // Audit Log Helper
  // --------------------------------------------------------------------------
  const logActivity = useCallback(
    (
      action: ActivityLog['action'],
      entityType: ActivityLog['entityType'],
      entityId: string,
      details: Record<string, unknown> | string
    ) => {
      const newLog: ActivityLog = {
        id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        userId: currentUser.id,
        userName: currentUser.name,
        userRole: currentRole,
        action,
        entityType,
        entityId,
        details,
        timestamp: new Date().toISOString(),
      };
      setActivityLogs((prev) => [newLog, ...prev]);
    },
    [currentUser, currentRole]
  );

  // --------------------------------------------------------------------------
  // 1. Role Switching
  // --------------------------------------------------------------------------
  const switchRole = useCallback(
    (newRole: Role | string) => {
      if (!newRole) return;
      const normalizedRole = (
        typeof newRole === 'string' ? newRole.toUpperCase() : newRole
      ) as Role;

      const defaultUser = DEFAULT_USERS?.[normalizedRole];
      const newUser: User = defaultUser || {
        id: currentUser?.id || `role-${String(newRole).toLowerCase()}`,
        name: currentUser?.name || 'Operational Responder',
        email: currentUser?.email || 'responder@reliefgrid.bd',
        role: normalizedRole || 'COORDINATOR',
        phone: currentUser?.phone || '+8801700000000',
        district: currentUser?.district || 'National HQ',
      };

      setCurrentRole(normalizedRole || 'COORDINATOR');
      setCurrentUser(newUser);

      const userId = newUser?.id || currentUser?.id || `role-${String(newRole).toLowerCase()}`;
      const userName = newUser?.name || currentUser?.name || 'Operational Responder';

      logActivity(
        'ROLE_SWITCHED',
        'USER',
        userId,
        `Role switched from ${currentRole} to ${normalizedRole} (active user: ${userName})`
      );
    },
    [currentRole, currentUser, logActivity]
  );

  // --------------------------------------------------------------------------
  // 2. Permission Evaluation
  // --------------------------------------------------------------------------
  const hasPermission = useCallback(
    (perm: Permission): boolean => {
      const allowed = ROLE_PERMISSIONS[currentRole] ?? [];
      return (allowed as readonly string[]).includes(perm);
    },
    [currentRole]
  );

  const permissions = useMemo(() => {
    const map: Partial<Record<Permission, boolean>> = {};
    const allowed = ROLE_PERMISSIONS[currentRole] ?? [];
    const allPerms: Permission[] = [
      'manage_users',
      'manage_system_settings',
      'create_incident',
      'verify_incident',
      'update_incident_status',
      'assign_teams',
      'create_emergency_request',
      'update_emergency_request',
      'manage_resources',
      'allocate_resources',
      'cancel_allocations',
      'manage_shelters',
      'update_shelter_occupancy',
      'admit_evacuees',
      'manage_teams',
      'create_task',
      'assign_task',
      'accept_task',
      'update_task_status',
      'view_analytics',
      'export_reports',
    ];

    for (const p of allPerms) {
      map[p] = (allowed as readonly string[]).includes(p);
    }
    return map as Record<Permission, boolean>;
  }, [currentRole]);

  const canAllocateResources = permissions.allocate_resources;
  const canManageShelters = permissions.manage_shelters;
  const canUpdateShelterOccupancy = permissions.update_shelter_occupancy;
  const canVerifyIncidents = permissions.verify_incident;
  const canAssignTeams = permissions.assign_teams;
  const canCreateEmergencyRequest = permissions.create_emergency_request;
  const canManageResources = permissions.manage_resources;
  const canManageTasks = permissions.create_task;
  const canAcceptTasks = permissions.accept_task;
  const canViewAnalytics = permissions.view_analytics;

  // --------------------------------------------------------------------------
  // 3. Resource Allocation Validation & Stock Management
  // --------------------------------------------------------------------------
  const allocateResource = useCallback(
    (input: AllocateResourceInput): AllocationResult => {
      // 1. Permission check
      if (!hasPermission('allocate_resources')) {
        return {
          success: false,
          error: `Permission Denied: Current role (${currentRole}) does not have permission to allocate relief resources.`,
        };
      }

      // 2. Input validation
      const requestedQty = Math.round(Number(input.quantity));
      if (!input.resourceId || !Number.isFinite(requestedQty) || requestedQty <= 0) {
        return {
          success: false,
          error: 'Invalid Allocation: Requested quantity must be a positive integer.',
        };
      }

      // 3. Locate resource
      const targetResource = resources.find((r) => r.id === input.resourceId);
      if (!targetResource) {
        return {
          success: false,
          error: `Resource with ID "${input.resourceId}" does not exist in inventory.`,
        };
      }

      // 4. Over-allocation check (Strict Invariant: requestedQty <= availableQuantity)
      if (requestedQty > targetResource.availableQuantity) {
        return {
          success: false,
          error: `Over-allocation Blocked: Requested ${requestedQty} ${targetResource.unit}, but only ${targetResource.availableQuantity} ${targetResource.unit} are available in stock.`,
        };
      }

      // 5. Calculate new quantities and statuses
      const newAllocatedQty = targetResource.allocatedQuantity + requestedQty;
      const newAvailableQty = targetResource.totalQuantity - newAllocatedQty;
      const newStatus: ResourceStatus =
        newAvailableQty === 0
          ? 'EXHAUSTED'
          : newAllocatedQty > 0
          ? 'ALLOCATED'
          : 'AVAILABLE';

      const updatedResource: Resource = {
        ...targetResource,
        allocatedQuantity: newAllocatedQty,
        availableQuantity: newAvailableQty,
        status: newStatus,
        updatedAt: new Date().toISOString(),
      };

      // 6. Create allocation record
      const allocationId = `alloc-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      const newAllocation: ResourceAllocation = {
        id: allocationId,
        resourceId: targetResource.id,
        resourceName: targetResource.name,
        organizationId: targetResource.organizationId,
        emergencyRequestId: input.emergencyRequestId,
        incidentId: input.incidentId,
        shelterId: input.shelterId,
        allocatedTo: input.allocatedTo,
        allocatedBy: currentUser.name,
        quantity: requestedQty,
        unit: targetResource.unit,
        status: 'DISPATCHED',
        dispatchedAt: new Date().toISOString(),
        transportMode: input.transportMode || 'TRUCK',
        driverOrContactPhone: input.driverOrContactPhone,
        notes: input.notes,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      // 7. Atomic state updates
      setResources((prev) =>
        prev.map((r) => (r.id === updatedResource.id ? updatedResource : r))
      );
      setResourceAllocations((prev) => [newAllocation, ...prev]);

      // If linked to emergency request, update the request
      if (input.emergencyRequestId) {
        setEmergencyRequests((prev) =>
          prev.map((req) => {
            if (req.id === input.emergencyRequestId) {
              const updatedAllocIds = req.allocatedResourceIds.includes(targetResource.id)
                ? req.allocatedResourceIds
                : [...req.allocatedResourceIds, targetResource.id];

              const updatedStatus: RequestStatus =
                req.status === 'PENDING' || req.status === 'ACKNOWLEDGED'
                  ? 'IN_PROGRESS'
                  : req.status;

              return {
                ...req,
                allocatedResourceIds: updatedAllocIds,
                status: updatedStatus,
                updatedAt: new Date().toISOString(),
              };
            }
            return req;
          })
        );
      }

      // 8. Audit log
      logActivity(
        'RESOURCE_ALLOCATED',
        'RESOURCE_ALLOCATION',
        newAllocation.id,
        `Allocated ${requestedQty} ${targetResource.unit} of "${targetResource.name}" to ${input.allocatedTo}. Stock remaining: ${newAvailableQty} ${targetResource.unit}.`
      );

      // 9. Sync protected resource allocation to Express backend with Bearer token
      if (getStoredToken()) {
        void allocationsApi
          .create({
            supplyId: targetResource.id,
            quantity: requestedQty,
            allocatedTo: input.allocatedTo,
            district: input.allocatedTo,
            incidentId: input.incidentId,
            notes: input.notes,
          })
          .catch(() => {});
      }

      return {
        success: true,
        allocation: newAllocation,
        updatedResource,
      };
    },
    [hasPermission, currentRole, resources, currentUser.name, logActivity]
  );

  const cancelAllocation = useCallback(
    (allocationId: string, reason?: string): { success: boolean; error?: string } => {
      if (!hasPermission('cancel_allocations')) {
        return {
          success: false,
          error: `Permission Denied: Current role (${currentRole}) cannot cancel resource allocations.`,
        };
      }

      const allocation = resourceAllocations.find((a) => a.id === allocationId);
      if (!allocation) {
        return { success: false, error: 'Allocation record not found.' };
      }
      if (allocation.status === 'CANCELLED') {
        return { success: false, error: 'Allocation is already cancelled.' };
      }

      const resource = resources.find((r) => r.id === allocation.resourceId);
      if (!resource) {
        return { success: false, error: 'Associated resource not found in inventory.' };
      }

      // Restore stock safely
      const restoredAllocated = Math.max(0, resource.allocatedQuantity - allocation.quantity);
      const restoredAvailable = resource.totalQuantity - restoredAllocated;
      const restoredStatus: ResourceStatus =
        restoredAllocated === 0
          ? 'AVAILABLE'
          : restoredAvailable === 0
          ? 'EXHAUSTED'
          : 'PARTIALLY_ALLOCATED';

      const updatedResource: Resource = {
        ...resource,
        allocatedQuantity: restoredAllocated,
        availableQuantity: restoredAvailable,
        status: restoredStatus,
        updatedAt: new Date().toISOString(),
      };

      // Mark allocation cancelled
      const updatedAllocation: ResourceAllocation = {
        ...allocation,
        status: 'CANCELLED',
        notes: reason ? `${allocation.notes || ''} [Cancelled: ${reason}]` : allocation.notes,
        updatedAt: new Date().toISOString(),
      };

      setResources((prev) =>
        prev.map((r) => (r.id === updatedResource.id ? updatedResource : r))
      );
      setResourceAllocations((prev) =>
        prev.map((a) => (a.id === allocationId ? updatedAllocation : a))
      );

      logActivity(
        'RESOURCE_DEALLOCATED',
        'RESOURCE_ALLOCATION',
        allocationId,
        `Cancelled allocation of ${allocation.quantity} ${allocation.unit} of "${resource.name}". Stock restored: ${restoredAvailable} ${resource.unit}.`
      );

      return { success: true };
    },
    [hasPermission, currentRole, resourceAllocations, resources, logActivity]
  );

  const addResource = useCallback(
    (
      data: Omit<Resource, 'id' | 'allocatedQuantity' | 'availableQuantity' | 'createdAt' | 'updatedAt'>
    ): { success: boolean; error?: string; resource?: Resource } => {
      if (!hasPermission('manage_resources')) {
        return {
          success: false,
          error: `Permission Denied: Current role (${currentRole}) cannot add new inventory resources.`,
        };
      }

      if (data.totalQuantity <= 0) {
        return { success: false, error: 'Initial total quantity must be greater than zero.' };
      }

      const newResource: Resource = {
        ...data,
        id: `res-custom-${Date.now()}`,
        allocatedQuantity: 0,
        availableQuantity: data.totalQuantity,
        status: 'AVAILABLE',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      setResources((prev) => [newResource, ...prev]);
      logActivity(
        'RESOURCE_ADDED',
        'RESOURCE',
        newResource.id,
        `Added new resource "${newResource.name}" with initial stock of ${newResource.totalQuantity} ${newResource.unit}.`
      );

      if (getStoredToken()) {
        void suppliesApi
          .create({
            itemName: newResource.name,
            category: newResource.category,
            quantity: newResource.totalQuantity,
            unit: newResource.unit,
            warehouseLocation:
              newResource.warehouseLocation?.address ||
              newResource.warehouseLocation?.district ||
              'Dhaka Central Depot',
            status: 'Available',
          })
          .catch(() => {});
      }

      return { success: true, resource: newResource };
    },
    [hasPermission, currentRole, logActivity]
  );

  // --------------------------------------------------------------------------
  // 4. Shelter Occupancy Validation (Strict Capacity Invariant)
  // --------------------------------------------------------------------------
  const updateShelterOccupancy = useCallback(
    (shelterId: string, newOccupancy: number): ShelterOccupancyResult => {
      // 1. Permission check
      if (!hasPermission('update_shelter_occupancy')) {
        return {
          success: false,
          error: `Permission Denied: Current role (${currentRole}) does not have permission to update shelter occupancy.`,
        };
      }

      // 2. Validate input number
      const occupancy = Math.round(Number(newOccupancy));
      if (!Number.isFinite(occupancy) || occupancy < 0) {
        return {
          success: false,
          error: 'Invalid Occupancy: Shelter occupancy must be a non-negative number.',
        };
      }

      // 3. Locate shelter
      const targetShelter = shelters.find((s) => s.id === shelterId);
      if (!targetShelter) {
        return {
          success: false,
          error: `Shelter with ID "${shelterId}" does not exist.`,
        };
      }

      // 4. Capacity invariant enforcement (Strict: newOccupancy <= shelter.capacity)
      if (occupancy > targetShelter.capacity) {
        const excess = occupancy - targetShelter.capacity;
        return {
          success: false,
          error: `Capacity Limit Exceeded: Cannot set occupancy to ${occupancy}. Maximum capacity for "${targetShelter.name}" is ${targetShelter.capacity} evacuees (${excess} over capacity).`,
        };
      }

      // 5. Compute new available space & status
      const availableSpace = targetShelter.capacity - occupancy;
      const ratio = occupancy / targetShelter.capacity;
      const status: ShelterStatus =
        occupancy >= targetShelter.capacity
          ? 'FULL'
          : ratio >= 0.85
          ? 'NEAR_CAPACITY'
          : 'OPEN';

      const updatedShelter: Shelter = {
        ...targetShelter,
        currentOccupancy: occupancy,
        availableSpace,
        status,
        updatedAt: new Date().toISOString(),
      };

      setShelters((prev) =>
        prev.map((s) => (s.id === shelterId ? updatedShelter : s))
      );

      logActivity(
        'SHELTER_OCCUPANCY_UPDATED',
        'SHELTER',
        targetShelter.id,
        `Updated occupancy for "${targetShelter.name}" to ${occupancy}/${targetShelter.capacity} (${Math.round(ratio * 100)}%). Status: ${status}.`
      );

      // Sync protected shelter occupancy update to Express backend with Bearer token
      if (getStoredToken()) {
        const backendStatus = status === 'FULL' ? 'full' : 'open';
        void sheltersApi
          .update(targetShelter.id, {
            currentOccupancy: occupancy,
            status: backendStatus,
          })
          .catch(() => {});
      }

      return {
        success: true,
        shelter: updatedShelter,
      };
    },
    [hasPermission, currentRole, shelters, logActivity]
  );

  const admitEvacuees = useCallback(
    (shelterId: string, count: number, notes?: string): ShelterOccupancyResult => {
      const shelter = shelters.find((s) => s.id === shelterId);
      if (!shelter) {
        return { success: false, error: 'Shelter not found.' };
      }

      const admitCount = Math.round(Number(count));
      if (!Number.isFinite(admitCount) || admitCount <= 0) {
        return { success: false, error: 'Evacuee count must be a positive number.' };
      }

      const targetOccupancy = shelter.currentOccupancy + admitCount;
      if (targetOccupancy > shelter.capacity) {
        return {
          success: false,
          error: `Admit Rejected: Shelter has only ${shelter.availableSpace} spaces available. Cannot admit ${admitCount} people without exceeding maximum capacity (${shelter.capacity}).`,
        };
      }

      const result = updateShelterOccupancy(shelterId, targetOccupancy);
      if (result.success) {
        logActivity(
          'EVACUEES_ADMITTED',
          'SHELTER',
          shelterId,
          `Admitted ${admitCount} evacuees into "${shelter.name}". ${notes ? `Notes: ${notes}` : ''}`
        );
      }
      return result;
    },
    [shelters, updateShelterOccupancy, logActivity]
  );

  const dischargeEvacuees = useCallback(
    (shelterId: string, count: number, notes?: string): ShelterOccupancyResult => {
      const shelter = shelters.find((s) => s.id === shelterId);
      if (!shelter) {
        return { success: false, error: 'Shelter not found.' };
      }

      const dischargeCount = Math.round(Number(count));
      if (!Number.isFinite(dischargeCount) || dischargeCount <= 0) {
        return { success: false, error: 'Discharge count must be a positive number.' };
      }

      if (dischargeCount > shelter.currentOccupancy) {
        return {
          success: false,
          error: `Discharge Rejected: Cannot discharge ${dischargeCount} people when current occupancy is only ${shelter.currentOccupancy}.`,
        };
      }

      const targetOccupancy = shelter.currentOccupancy - dischargeCount;
      const result = updateShelterOccupancy(shelterId, targetOccupancy);
      if (result.success) {
        logActivity(
          'EVACUEES_DISCHARGED',
          'SHELTER',
          shelterId,
          `Discharged ${dischargeCount} evacuees from "${shelter.name}". ${notes ? `Notes: ${notes}` : ''}`
        );
      }
      return result;
    },
    [shelters, updateShelterOccupancy, logActivity]
  );

  const addShelter = useCallback(
    (
      data: Omit<Shelter, 'id' | 'availableSpace' | 'status' | 'createdAt' | 'updatedAt'>
    ): { success: boolean; error?: string; shelter?: Shelter } => {
      if (!hasPermission('manage_shelters')) {
        return {
          success: false,
          error: `Permission Denied: Current role (${currentRole}) cannot register shelters.`,
        };
      }

      if (data.capacity <= 0) {
        return { success: false, error: 'Shelter capacity must be greater than zero.' };
      }

      const occupancy = Math.min(data.currentOccupancy, data.capacity);
      const availableSpace = data.capacity - occupancy;
      const status: ShelterStatus =
        occupancy >= data.capacity
          ? 'FULL'
          : occupancy / data.capacity >= 0.85
          ? 'NEAR_CAPACITY'
          : 'OPEN';

      const newShelter: Shelter = {
        ...data,
        id: `shelter-custom-${Date.now()}`,
        currentOccupancy: occupancy,
        availableSpace,
        status,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      setShelters((prev) => [newShelter, ...prev]);
      logActivity(
        'SHELTER_CREATED',
        'SHELTER',
        newShelter.id,
        `Registered new shelter "${newShelter.name}" with capacity of ${newShelter.capacity}.`
      );

      return { success: true, shelter: newShelter };
    },
    [hasPermission, currentRole, logActivity]
  );

  // --------------------------------------------------------------------------
  // 5. Incident Life-cycle Management
  // --------------------------------------------------------------------------
  const createIncident = useCallback(
    (input: CreateIncidentInput): Incident => {
      const id = `inc-${Date.now()}`;
      const now = new Date().toISOString();

      const partialIncident: Incident = {
        id,
        title: input.title,
        description: input.description,
        type: input.type,
        severity: input.severity,
        status: hasPermission('verify_incident') ? 'VERIFIED' : 'REPORTED',
        location: input.location,
        affectedPeopleCount: input.affectedPeopleCount,
        displacedCount: input.displacedCount,
        casualtiesCount: input.casualtiesCount || 0,
        injuredCount: input.injuredCount || 0,
        reportedBy: currentUser.name,
        reporterPhone: input.reporterPhone || currentUser.phone,
        reportedAt: now,
        verifiedAt: hasPermission('verify_incident') ? now : undefined,
        verifiedBy: hasPermission('verify_incident') ? currentUser.name : undefined,
        assignedTeamIds: [],
        priorityScore: 0,
        waterLevelMeters: input.waterLevelMeters,
        tags: input.tags || [input.type.toLowerCase(), input.location.district.toLowerCase()],
        createdAt: now,
        updatedAt: now,
      };

      partialIncident.priorityScore = calculateIncidentPriority(partialIncident);

      setIncidents((prev) => [partialIncident, ...prev]);
      logActivity(
        'INCIDENT_CREATED',
        'INCIDENT',
        partialIncident.id,
        `Created incident "${partialIncident.title}" (${partialIncident.severity} severity) in ${partialIncident.location.district}.`
      );

      // Sync incident creation to Express backend (with Bearer token if logged in)
      void incidentsApi
        .create({
          title: partialIncident.title,
          description: partialIncident.description,
          district: partialIncident.location.district,
          location: partialIncident.location.address || partialIncident.location.upazila,
          severity:
            partialIncident.severity === 'MEDIUM'
              ? 'moderate'
              : partialIncident.severity.toLowerCase(),
          status: 'active',
          affectedPeople: partialIncident.affectedPeopleCount,
          reportedAt: partialIncident.reportedAt,
        })
        .catch(() => {});

      return partialIncident;
    },
    [hasPermission, currentUser, logActivity]
  );

  const updateIncidentStatus = useCallback(
    (incidentId: string, status: IncidentStatus) => {
      if (!hasPermission('update_incident_status')) {
        console.warn(`Role ${currentRole} cannot update incident status`);
        return;
      }

      setIncidents((prev) =>
        prev.map((inc) => {
          if (inc.id === incidentId) {
            const updated = {
              ...inc,
              status,
              verifiedAt: status === 'VERIFIED' && !inc.verifiedAt ? new Date().toISOString() : inc.verifiedAt,
              updatedAt: new Date().toISOString(),
            };
            updated.priorityScore = calculateIncidentPriority(updated);
            return updated;
          }
          return inc;
        })
      );

      logActivity(
        'INCIDENT_STATUS_UPDATED',
        'INCIDENT',
        incidentId,
        `Updated incident status to ${status}.`
      );

      if (getStoredToken()) {
        const backendStatus = status === 'RESOLVED' || status === 'CONTAINED' ? 'resolved' : 'active';
        void incidentsApi.update(incidentId, { status: backendStatus }).catch(() => {});
      }
    },
    [hasPermission, currentRole, logActivity]
  );

  const assignTeamToIncident = useCallback(
    (incidentId: string, teamId: string) => {
      if (!hasPermission('assign_teams')) {
        console.warn(`Role ${currentRole} cannot assign field teams`);
        return;
      }

      setIncidents((prev) =>
        prev.map((inc) => {
          if (inc.id === incidentId) {
            const teamIds = inc.assignedTeamIds.includes(teamId)
              ? inc.assignedTeamIds
              : [...inc.assignedTeamIds, teamId];
            return {
              ...inc,
              assignedTeamIds: teamIds,
              status: inc.status === 'REPORTED' || inc.status === 'VERIFIED' ? 'RESPONDING' : inc.status,
              updatedAt: new Date().toISOString(),
            };
          }
          return inc;
        })
      );

      setTeams((prev) =>
        prev.map((t) => (t.id === teamId ? { ...t, assignedIncidentId: incidentId, status: 'DEPLOYED' } : t))
      );

      logActivity(
        'TEAM_DEPLOYED',
        'TEAM',
        teamId,
        `Assigned team ${teamId} to incident ${incidentId}.`
      );
    },
    [hasPermission, currentRole, logActivity]
  );

  // --------------------------------------------------------------------------
  // 6. Emergency Requests Life-cycle Management
  // --------------------------------------------------------------------------
  const createEmergencyRequest = useCallback(
    (input: CreateEmergencyRequestInput): EmergencyRequest => {
      const id = `req-${Date.now()}`;
      const now = new Date().toISOString();

      const partialReq: EmergencyRequest = {
        id,
        incidentId: input.incidentId,
        requesterName: input.requesterName,
        requesterPhone: input.requesterPhone,
        alternativePhone: input.alternativePhone,
        location: input.location,
        affectedPeopleCount: input.affectedPeopleCount,
        infantsCount: input.infantsCount || 0,
        elderlyCount: input.elderlyCount || 0,
        pregnantWomenCount: input.pregnantWomenCount || 0,
        category: input.category,
        details: input.details,
        urgency: input.urgency,
        severity: input.severity,
        status: 'PENDING',
        priorityScore: 0,
        allocatedResourceIds: [],
        requestedAt: now,
        notes: input.notes,
        createdAt: now,
        updatedAt: now,
      };

      partialReq.priorityScore = calculateEmergencyRequestPriority(partialReq);

      setEmergencyRequests((prev) => [partialReq, ...prev]);
      logActivity(
        'REQUEST_CREATED',
        'EMERGENCY_REQUEST',
        partialReq.id,
        `New emergency request for ${partialReq.category} submitted for ${partialReq.affectedPeopleCount} people in ${partialReq.location.district}.`
      );

      return partialReq;
    },
    [logActivity]
  );

  const updateRequestStatus = useCallback(
    (requestId: string, status: RequestStatus) => {
      setEmergencyRequests((prev) =>
        prev.map((req) => {
          if (req.id === requestId) {
            const updated = {
              ...req,
              status,
              fulfilledAt: status === 'FULFILLED' ? new Date().toISOString() : req.fulfilledAt,
              updatedAt: new Date().toISOString(),
            };
            updated.priorityScore = calculateEmergencyRequestPriority(updated);
            return updated;
          }
          return req;
        })
      );

      logActivity(
        'REQUEST_STATUS_UPDATED',
        'EMERGENCY_REQUEST',
        requestId,
        `Emergency request ${requestId} status updated to ${status}.`
      );

      if (getStoredToken()) {
        const backendStatus =
          status === 'FULFILLED'
            ? 'fulfilled'
            : status === 'CANCELLED'
            ? 'cancelled'
            : status === 'IN_PROGRESS'
            ? 'in-progress'
            : 'pending';
        void requestsApi.update(requestId, { status: backendStatus }).catch(() => {});
      }
    },
    [logActivity]
  );

  // --------------------------------------------------------------------------
  // 7. Volunteer Tasks Management
  // --------------------------------------------------------------------------
  const createTask = useCallback(
    (input: CreateTaskInput): VolunteerTask => {
      const id = `task-${Date.now()}`;
      const now = new Date().toISOString();

      const newTask: VolunteerTask = {
        id,
        title: input.title,
        description: input.description,
        incidentId: input.incidentId,
        shelterId: input.shelterId,
        emergencyRequestId: input.emergencyRequestId,
        assignedVolunteerIds: input.assignedVolunteerIds,
        assignedTeamId: input.assignedTeamId,
        priority: input.priority,
        status: 'TODO',
        location: input.location,
        dueDate: input.dueDate,
        requiredSkills: input.requiredSkills,
        createdBy: currentUser.name,
        createdAt: now,
        updatedAt: now,
      };

      setTasks((prev) => [newTask, ...prev]);
      logActivity('TASK_CREATED', 'TASK', newTask.id, `Created task "${newTask.title}".`);
      return newTask;
    },
    [currentUser.name, logActivity]
  );

  const updateTaskStatus = useCallback(
    (taskId: string, status: TaskStatus) => {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === taskId
            ? {
                ...t,
                status,
                completedAt: status === 'COMPLETED' ? new Date().toISOString() : t.completedAt,
                updatedAt: new Date().toISOString(),
              }
            : t
        )
      );
      logActivity('TASK_STATUS_UPDATED', 'TASK', taskId, `Task status changed to ${status}.`);
    },
    [logActivity]
  );

  const assignVolunteerToTask = useCallback(
    (taskId: string, volunteerId: string) => {
      setTasks((prev) =>
        prev.map((t) => {
          if (t.id === taskId) {
            const assigned = t.assignedVolunteerIds.includes(volunteerId)
              ? t.assignedVolunteerIds
              : [...t.assignedVolunteerIds, volunteerId];
            return {
              ...t,
              assignedVolunteerIds: assigned,
              status: t.status === 'TODO' ? 'IN_PROGRESS' : t.status,
              updatedAt: new Date().toISOString(),
            };
          }
          return t;
        })
      );

      setVolunteers((prev) =>
        prev.map((v) => (v.id === volunteerId ? { ...v, status: 'ON_DUTY', assignedTaskId: taskId } : v))
      );

      logActivity(
        'TASK_ASSIGNED',
        'TASK',
        taskId,
        `Assigned volunteer ${volunteerId} to task ${taskId}.`
      );
    },
    [logActivity]
  );

  // --------------------------------------------------------------------------
  // 8. Derived Aggregate Dashboard Metrics
  // --------------------------------------------------------------------------
  const stats: DashboardStats = useMemo(() => {
    const totalIncidents = incidents.length;
    const activeIncidents = incidents.filter(
      (i) => i.status === 'REPORTED' || i.status === 'VERIFIED' || i.status === 'RESPONDING'
    ).length;

    const totalAffected = incidents.reduce((sum, i) => sum + i.affectedPeopleCount, 0);
    const totalDisplaced = incidents.reduce((sum, i) => sum + i.displacedCount, 0);

    const criticalRequestsCount = emergencyRequests.filter(
      (r) => r.urgency === 'CRITICAL' && r.status !== 'FULFILLED' && r.status !== 'CANCELLED'
    ).length;

    const pendingRequestsCount = emergencyRequests.filter(
      (r) => r.status === 'PENDING' || r.status === 'ACKNOWLEDGED'
    ).length;

    const totalShelters = shelters.length;
    const totalShelterCapacity = shelters.reduce((sum, s) => sum + s.capacity, 0);
    const totalShelterOccupancy = shelters.reduce((sum, s) => sum + s.currentOccupancy, 0);

    const overallOccupancyRate =
      totalShelterCapacity > 0
        ? Math.round((totalShelterOccupancy / totalShelterCapacity) * 1000) / 10
        : 0;

    const totalResourcesCount = resources.length;
    const availableResourcesCount = resources.filter((r) => r.availableQuantity > 0).length;
    const exhaustedResourcesCount = resources.filter((r) => r.availableQuantity === 0).length;

    const activeVolunteersCount = volunteers.filter((v) => v.status === 'ON_DUTY').length;
    const deployedTeamsCount = teams.filter((t) => t.status === 'DEPLOYED').length;

    return {
      totalIncidents,
      activeIncidents,
      totalAffected,
      totalDisplaced,
      criticalRequestsCount,
      pendingRequestsCount,
      totalShelters,
      totalShelterCapacity,
      totalShelterOccupancy,
      overallOccupancyRate,
      totalResourcesCount,
      availableResourcesCount,
      exhaustedResourcesCount,
      activeVolunteersCount,
      deployedTeamsCount,
    };
  }, [incidents, emergencyRequests, shelters, resources, volunteers, teams]);

  // --------------------------------------------------------------------------
  // 9. Reset State
  // --------------------------------------------------------------------------
  const resetToSeedData = useCallback(() => {
    const fresh = getInitialSeedData();
    setOrganizations(fresh.organizations);
    setIncidents(fresh.incidents);
    setEmergencyRequests(fresh.emergencyRequests);
    setResources(fresh.resources);
    setResourceAllocations(fresh.resourceAllocations);
    setShelters(fresh.shelters);
    setTeams(fresh.teams);
    setVolunteers(fresh.volunteers);
    setTasks(fresh.volunteerTasks);
    setActivityLogs(fresh.activityLogs);

    try {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('reliefgrid_incidents');
        localStorage.removeItem('reliefgrid_requests');
        localStorage.removeItem('reliefgrid_resources');
        localStorage.removeItem('reliefgrid_shelters');
        localStorage.removeItem('reliefgrid_role');
      }
    } catch {}

    logActivity('SYSTEM_RESET', 'SYSTEM', 'master-seed', 'Reset platform state to initial seed baseline.');
  }, [logActivity]);

  // --------------------------------------------------------------------------
  // Context Value Assembly
  // --------------------------------------------------------------------------
  const value: ReliefContextType = useMemo(
    () => ({
      currentRole,
      currentUser,
      authToken,
      isAuthenticated: Boolean(authToken),
      switchRole,
      setCurrentUser,
      setAuthSession,
      logout,
      hasPermission,
      permissions,
      canAllocateResources,
      canManageShelters,
      canUpdateShelterOccupancy,
      canVerifyIncidents,
      canAssignTeams,
      canCreateEmergencyRequest,
      canManageResources,
      canManageTasks,
      canAcceptTasks,
      canViewAnalytics,
      organizations,
      incidents,
      emergencyRequests,
      resources,
      resourceAllocations,
      shelters,
      teams,
      volunteers,
      tasks,
      activityLogs,
      allocateResource,
      cancelAllocation,
      addResource,
      updateShelterOccupancy,
      admitEvacuees,
      dischargeEvacuees,
      addShelter,
      createIncident,
      updateIncidentStatus,
      assignTeamToIncident,
      createEmergencyRequest,
      updateRequestStatus,
      createTask,
      updateTaskStatus,
      assignVolunteerToTask,
      stats,
      resetToSeedData,
    }),
    [
      currentRole,
      currentUser,
      authToken,
      switchRole,
      setCurrentUser,
      setAuthSession,
      logout,
      hasPermission,
      permissions,
      canAllocateResources,
      canManageShelters,
      canUpdateShelterOccupancy,
      canVerifyIncidents,
      canAssignTeams,
      canCreateEmergencyRequest,
      canManageResources,
      canManageTasks,
      canAcceptTasks,
      canViewAnalytics,
      organizations,
      incidents,
      emergencyRequests,
      resources,
      resourceAllocations,
      shelters,
      teams,
      volunteers,
      tasks,
      activityLogs,
      allocateResource,
      cancelAllocation,
      addResource,
      updateShelterOccupancy,
      admitEvacuees,
      dischargeEvacuees,
      addShelter,
      createIncident,
      updateIncidentStatus,
      assignTeamToIncident,
      createEmergencyRequest,
      updateRequestStatus,
      createTask,
      updateTaskStatus,
      assignVolunteerToTask,
      stats,
      resetToSeedData,
    ]
  );

  return <ReliefContext.Provider value={value}>{children}</ReliefContext.Provider>;
}

// ============================================================================
// CUSTOM HOOK
// ============================================================================

export function useReliefStore(): ReliefContextType {
  const context = useContext(ReliefContext);
  if (!context) {
    throw new Error(
      'useReliefStore must be used within a <ReliefProvider>. Please ensure <ReliefProvider> wraps your component tree.'
    );
  }
  return context;
}
