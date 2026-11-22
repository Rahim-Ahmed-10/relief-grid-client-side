/**
 * ReliefGrid - Core Domain Type Definitions
 * Disaster Response & Relief Coordination Platform (Bangladesh)
 */

// ============================================================================
// 1. ROLES & AUTHENTICATION
// ============================================================================

export type Role = 'ADMIN' | 'COORDINATOR' | 'ORGANIZATION' | 'VOLUNTEER' | 'SHELTER_MANAGER';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  phone: string;
  organizationId?: string;
  shelterId?: string;
  avatar?: string;
  district?: string;
  badge?: string;
}

export type Permission =
  | 'manage_users'
  | 'manage_system_settings'
  | 'create_incident'
  | 'verify_incident'
  | 'update_incident_status'
  | 'assign_teams'
  | 'create_emergency_request'
  | 'update_emergency_request'
  | 'manage_resources'
  | 'allocate_resources'
  | 'cancel_allocations'
  | 'manage_shelters'
  | 'update_shelter_occupancy'
  | 'admit_evacuees'
  | 'manage_teams'
  | 'create_task'
  | 'assign_task'
  | 'accept_task'
  | 'update_task_status'
  | 'view_analytics'
  | 'export_reports';

export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  ADMIN: [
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
  ],
  COORDINATOR: [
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
  ],
  ORGANIZATION: [
    'create_incident',
    'create_emergency_request',
    'update_emergency_request',
    'manage_resources',
    'allocate_resources',
    'cancel_allocations',
    'manage_teams',
    'create_task',
    'assign_task',
    'update_task_status',
    'view_analytics',
  ],
  SHELTER_MANAGER: [
    'create_incident',
    'create_emergency_request',
    'manage_shelters',
    'update_shelter_occupancy',
    'admit_evacuees',
    'create_task',
    'update_task_status',
    'view_analytics',
  ],
  VOLUNTEER: [
    'create_incident',
    'create_emergency_request',
    'accept_task',
    'update_task_status',
  ],
} as const;

// Default demo users for instantaneous role switching
export const DEFAULT_USERS: Record<Role, User> = {
  ADMIN: {
    id: 'user-admin-01',
    name: 'Brigadier Gen. Tariqul Islam',
    email: 'tariqul.islam@modmr.gov.bd',
    role: 'ADMIN',
    phone: '+8801711000001',
    district: 'Dhaka',
    badge: 'National Director - MoDMR',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=120&auto=format&fit=crop&q=80',
  },
  COORDINATOR: {
    id: 'user-coord-01',
    name: 'Dr. Shahana Parveen',
    email: 'shahana.coord@reliefgrid.org.bd',
    role: 'COORDINATOR',
    phone: '+8801711000002',
    district: 'Sylhet',
    badge: 'Regional Ops Commander (Sylhet Division)',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=120&auto=format&fit=crop&q=80',
  },
  ORGANIZATION: {
    id: 'user-org-01',
    name: 'Kazi Mahbubur Rahman',
    email: 'mahbub.bdrcs@redcrescent.org.bd',
    role: 'ORGANIZATION',
    organizationId: 'org-bdrcs',
    phone: '+8801711000003',
    district: 'Chittagong',
    badge: 'Disaster Lead - BDRCS',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80',
  },
  SHELTER_MANAGER: {
    id: 'user-shelter-01',
    name: 'Abdul Malek Master',
    email: 'malek.shelter@tahirpur.edu.bd',
    role: 'SHELTER_MANAGER',
    shelterId: 'shelter-sunamganj-01',
    phone: '+8801711000004',
    district: 'Sunamganj',
    badge: 'Headmaster & Shelter Commander',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&auto=format&fit=crop&q=80',
  },
  VOLUNTEER: {
    id: 'user-vol-01',
    name: 'Farzana Akter Ritu',
    email: 'farzana.volunteer@gmail.com',
    role: 'VOLUNTEER',
    phone: '+8801711000005',
    district: 'Feni',
    badge: 'Rapid Rescue Swimmer (Level 2)',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=120&auto=format&fit=crop&q=80',
  },
};

// ============================================================================
// 2. GEOGRAPHIC & LOCATION DEFINITIONS
// ============================================================================

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface LocationInfo extends Coordinates {
  division: string;
  district: string;
  upazila: string;
  union?: string;
  address: string;
  landmark?: string;
}

// ============================================================================
// 3. ORGANIZATIONS
// ============================================================================

export type OrganizationType =
  | 'GOVERNMENT'
  | 'NGO'
  | 'INTERNATIONAL'
  | 'COMMUNITY'
  | 'PRIVATE';

export type OrganizationStatus = 'ACTIVE' | 'PENDING' | 'INACTIVE';

export interface Organization {
  id: string;
  name: string;
  code: string;
  type: OrganizationType;
  registrationNumber: string;
  contactPerson: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  district: string;
  division: string;
  headquarters: LocationInfo;
  verified: boolean;
  status: OrganizationStatus;
  capabilities: string[];
  activePersonnel: number;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// 4. INCIDENTS
// ============================================================================

export type DisasterType =
  | 'FLOOD'
  | 'FLASH_FLOOD'
  | 'CYCLONE'
  | 'LANDSLIDE'
  | 'RIVER_EROSION'
  | 'STORM_SURGE'
  | 'TORNADO'
  | 'FIRE'
  | 'DROUGHT'
  | 'WATERLOGGING'
  | 'OTHER';

export type SeverityLevel = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

export type IncidentStatus =
  | 'REPORTED'
  | 'VERIFIED'
  | 'RESPONDING'
  | 'CONTAINED'
  | 'RESOLVED';

export interface Incident {
  id: string;
  title: string;
  description: string;
  type: DisasterType;
  severity: SeverityLevel;
  status: IncidentStatus;
  location: LocationInfo;
  affectedPeopleCount: number;
  displacedCount: number;
  casualtiesCount: number;
  injuredCount: number;
  reportedBy: string;
  reporterPhone?: string;
  reportedAt: string;
  verifiedAt?: string;
  verifiedBy?: string;
  assignedTeamIds: string[];
  priorityScore: number;
  waterLevelMeters?: number;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// 5. EMERGENCY REQUESTS
// ============================================================================

export type RequestCategory =
  | 'DRY_FOOD'
  | 'DRINKING_WATER'
  | 'COOKED_FOOD'
  | 'MEDICAL_AID'
  | 'RESCUE_EVACUATION'
  | 'SHELTER_KIT'
  | 'BABY_CARE'
  | 'HYGIENE_KIT'
  | 'POWER_LIGHTING'
  | 'CLOTHING'
  | 'OTHER';

export type UrgencyLevel = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

export type RequestStatus =
  | 'PENDING'
  | 'ACKNOWLEDGED'
  | 'IN_PROGRESS'
  | 'FULFILLED'
  | 'CANCELLED';

export interface EmergencyRequest {
  id: string;
  incidentId?: string;
  requesterName: string;
  requesterPhone: string;
  alternativePhone?: string;
  location: LocationInfo;
  affectedPeopleCount: number;
  infantsCount?: number;
  elderlyCount?: number;
  pregnantWomenCount?: number;
  category: RequestCategory;
  details: string;
  urgency: UrgencyLevel;
  severity: SeverityLevel;
  status: RequestStatus;
  priorityScore: number;
  assignedOrganizationId?: string;
  allocatedResourceIds: string[];
  requestedAt: string;
  fulfilledAt?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// 6. RESOURCES & ALLOCATIONS
// ============================================================================

export type ResourceCategory =
  | 'FOOD'
  | 'WATER'
  | 'MEDICAL'
  | 'SHELTER_MATERIAL'
  | 'CLOTHING'
  | 'RESCUE_EQUIPMENT'
  | 'HYGIENE'
  | 'POWER_LIGHTING'
  | 'OTHER';

export type ResourceStatus =
  | 'AVAILABLE'
  | 'PARTIALLY_ALLOCATED'
  | 'ALLOCATED'
  | 'EXHAUSTED';

export interface Resource {
  id: string;
  organizationId: string;
  name: string;
  category: ResourceCategory;
  unit: string; // e.g. "bags (25kg)", "liters", "boxes", "kits", "pieces", "tents"
  totalQuantity: number;
  allocatedQuantity: number;
  availableQuantity: number; // Invariant: totalQuantity - allocatedQuantity
  warehouseLocation: LocationInfo;
  status: ResourceStatus;
  batchNumber?: string;
  expiryDate?: string;
  costPerUnitBDT?: number;
  createdAt: string;
  updatedAt: string;
}

export type AllocationStatus =
  | 'PLANNED'
  | 'DISPATCHED'
  | 'DELIVERED'
  | 'RETURNED'
  | 'CANCELLED';

export interface ResourceAllocation {
  id: string;
  resourceId: string;
  resourceName: string;
  organizationId: string;
  emergencyRequestId?: string;
  incidentId?: string;
  shelterId?: string;
  allocatedTo: string; // Recipient label or Request ID
  allocatedBy: string; // User ID or Name
  quantity: number;
  unit: string;
  status: AllocationStatus;
  dispatchedAt?: string;
  deliveredAt?: string;
  transportMode?: 'BOAT' | 'TRUCK' | 'HELICOPTER' | 'ON_FOOT';
  driverOrContactPhone?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// 7. SHELTERS
// ============================================================================

export type ShelterType =
  | 'CYCLONE_SHELTER'
  | 'SCHOOL'
  | 'COLLEGE'
  | 'COMMUNITY_CENTER'
  | 'TEMPORARY_CAMP'
  | 'HOSPITAL'
  | 'MOSQUE_MADRASAH';

export type ShelterStatus = 'OPEN' | 'NEAR_CAPACITY' | 'FULL' | 'CLOSED';

export interface ShelterFacilities {
  waterSupply: boolean;
  sanitation: boolean;
  medicalPost: boolean;
  electricity: boolean;
  solarPower: boolean;
  disabledAccess: boolean;
  separateRoomsWomen: boolean;
  cookingFacilities: boolean;
  livestockShelter: boolean;
}

export interface Shelter {
  id: string;
  name: string;
  code: string;
  type: ShelterType;
  location: LocationInfo;
  capacity: number;
  currentOccupancy: number;
  availableSpace: number; // Invariant: capacity - currentOccupancy
  status: ShelterStatus;
  managerId?: string;
  managerName?: string;
  managerPhone?: string;
  facilities: ShelterFacilities;
  contactPerson: string;
  contactPhone: string;
  livestockCapacity?: number;
  currentLivestock?: number;
  district: string;
  upazila: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// 8. TEAMS & VOLUNTEERS
// ============================================================================

export type TeamSpecialization =
  | 'SEARCH_AND_RESCUE'
  | 'MEDICAL_FIRST_AID'
  | 'FOOD_DISTRIBUTION'
  | 'WATER_SANITATION'
  | 'LOGISTICS'
  | 'SHELTER_SUPPORT'
  | 'BOAT_OPERATIONS';

export type TeamStatus = 'STANDBY' | 'DEPLOYED' | 'RESTING' | 'RETURNING';

export interface Team {
  id: string;
  name: string;
  organizationId: string;
  teamLeaderId: string;
  teamLeaderName: string;
  teamLeaderPhone: string;
  memberCount: number;
  specialization: TeamSpecialization;
  status: TeamStatus;
  currentLocation?: LocationInfo;
  assignedIncidentId?: string;
  memberIds: string[];
  vehicleOrBoatAssigned?: string;
  createdAt: string;
  updatedAt: string;
}

export type VolunteerStatus = 'AVAILABLE' | 'ON_DUTY' | 'UNAVAILABLE';

export interface Volunteer {
  id: string;
  name: string;
  phone: string;
  email: string;
  role: 'VOLUNTEER';
  organizationId?: string;
  teamId?: string;
  skills: string[];
  bloodGroup: 'A+' | 'A-' | 'B+' | 'B-' | 'O+' | 'O-' | 'AB+' | 'AB-';
  district: string;
  upazila: string;
  status: VolunteerStatus;
  emergencyContact: string;
  assignedTaskId?: string;
  createdAt: string;
}

// ============================================================================
// 9. VOLUNTEER TASKS
// ============================================================================

export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export interface VolunteerTask {
  id: string;
  title: string;
  description: string;
  incidentId?: string;
  shelterId?: string;
  emergencyRequestId?: string;
  assignedVolunteerIds: string[];
  assignedTeamId?: string;
  priority: TaskPriority;
  status: TaskStatus;
  location: LocationInfo;
  dueDate?: string;
  requiredSkills: string[];
  createdBy: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// 10. ACTIVITY LOGS
// ============================================================================

export type ActivityAction =
  | 'ROLE_SWITCHED'
  | 'INCIDENT_CREATED'
  | 'INCIDENT_VERIFIED'
  | 'INCIDENT_STATUS_UPDATED'
  | 'REQUEST_CREATED'
  | 'REQUEST_STATUS_UPDATED'
  | 'RESOURCE_ADDED'
  | 'RESOURCE_ALLOCATED'
  | 'RESOURCE_DEALLOCATED'
  | 'SHELTER_CREATED'
  | 'SHELTER_OCCUPANCY_UPDATED'
  | 'EVACUEES_ADMITTED'
  | 'EVACUEES_DISCHARGED'
  | 'TEAM_DEPLOYED'
  | 'TEAM_STATUS_UPDATED'
  | 'TASK_CREATED'
  | 'TASK_ASSIGNED'
  | 'TASK_STATUS_UPDATED'
  | 'SYSTEM_RESET';

export type EntityType =
  | 'INCIDENT'
  | 'EMERGENCY_REQUEST'
  | 'RESOURCE'
  | 'RESOURCE_ALLOCATION'
  | 'SHELTER'
  | 'TEAM'
  | 'VOLUNTEER'
  | 'TASK'
  | 'ORGANIZATION'
  | 'USER'
  | 'SYSTEM';

export interface ActivityLog {
  id: string;
  userId: string;
  userName: string;
  userRole: Role;
  action: ActivityAction;
  entityType: EntityType;
  entityId: string;
  details: Record<string, unknown> | string;
  timestamp: string;
}
