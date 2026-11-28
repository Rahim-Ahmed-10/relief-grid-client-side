/**
 * ReliefGrid - Deterministic Realistic Seed Data Generator for Bangladesh Disaster Response
 * Generates 8 organizations, 55 incidents, 125 emergency requests, 25 shelters,
 * 100 volunteers, 12 field teams, 530+ resource records, plus initial allocations and tasks.
 */

import {
  ActivityLog,
  EmergencyRequest,
  Incident,
  LocationInfo,
  Organization,
  RequestCategory,
  Resource,
  ResourceAllocation,
  ResourceCategory,
  ResourceStatus,
  SeverityLevel,
  Shelter,
  ShelterType,
  Team,
  UrgencyLevel,
  Volunteer,
  VolunteerTask,
} from './types';
import {
  calculateEmergencyRequestPriority,
  calculateIncidentPriority,
} from './priority';

// ============================================================================
// 1. DETERMINISTIC PRNG (Mulberry32)
// ============================================================================

const SEED_CONSTANT = 19710326; // Historic Independence Seed
let currentSeed = SEED_CONSTANT;

function seededRandom(): number {
  currentSeed |= 0;
  currentSeed = (currentSeed + 0x6d2b79f5) | 0;
  let t = Math.imul(currentSeed ^ (currentSeed >>> 15), 1 | currentSeed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function resetSeedRandom(customSeed: number = SEED_CONSTANT): void {
  currentSeed = customSeed;
}

resetSeedRandom(SEED_CONSTANT);

function randInt(min: number, max: number): number {
  return Math.floor(seededRandom() * (max - min + 1)) + min;
}

function randChoice<T>(items: readonly T[] | T[]): T {
  return items[Math.floor(seededRandom() * items.length)];
}

function randSubset<T>(items: readonly T[] | T[], count: number): T[] {
  const copy = [...items];
  const n = copy.length;
  const k = Math.min(count, n);
  for (let i = 0; i < k; i++) {
    const j = i + Math.floor(seededRandom() * (n - i));
    const temp = copy[i];
    copy[i] = copy[j];
    copy[j] = temp;
  }
  return copy.slice(0, k);
}

// Reference simulation timestamp: 2026-11-22T12:00:00Z
const BASE_TIMESTAMP = new Date('2026-11-22T12:00:00.000Z').getTime();

function randPastTimestamp(hoursBackMax: number): string {
  const offsetMs = randInt(1, hoursBackMax * 60) * 60 * 1000;
  return new Date(BASE_TIMESTAMP - offsetMs).toISOString();
}

// ============================================================================
// 2. BANGLADESH GEOGRAPHIC PRESETS
// ============================================================================

interface DistrictHub {
  division: string;
  district: string;
  upazilas: string[];
  lat: number;
  lng: number;
  primaryRisks: ('FLOOD' | 'FLASH_FLOOD' | 'CYCLONE' | 'LANDSLIDE' | 'RIVER_EROSION' | 'WATERLOGGING')[];
}

const BANGLADESH_HOTSPOTS: DistrictHub[] = [
  {
    division: 'Sylhet',
    district: 'Sunamganj',
    upazilas: ['Tahirpur', 'Jamalganj', 'Dharmapasha', 'Bishwamvarpur', 'Chhatak', 'Jagannathpur', 'Sunamganj Sadar'],
    lat: 25.0715,
    lng: 91.3992,
    primaryRisks: ['FLASH_FLOOD', 'FLOOD'],
  },
  {
    division: 'Sylhet',
    district: 'Sylhet',
    upazilas: ['Companiganj', 'Gowainghat', 'Kanaighat', 'Jaintiapur', 'Fenchuganj', 'Zakiganj'],
    lat: 24.8949,
    lng: 91.8687,
    primaryRisks: ['FLASH_FLOOD', 'FLOOD', 'LANDSLIDE'],
  },
  {
    division: 'Chittagong',
    district: 'Feni',
    upazilas: ['Parshuram', 'Fulgazi', 'Chhagalnaiya', 'Feni Sadar', 'Daganbhuiyan', 'Sonagazi'],
    lat: 23.0159,
    lng: 91.3976,
    primaryRisks: ['FLASH_FLOOD', 'FLOOD', 'WATERLOGGING'],
  },
  {
    division: 'Chittagong',
    district: 'Noakhali',
    upazilas: ['Begumganj', 'Senbagh', 'Hatiya', 'Companyganj', 'Subarnachar', 'Kabirhat'],
    lat: 22.8696,
    lng: 91.0998,
    primaryRisks: ['FLOOD', 'WATERLOGGING', 'CYCLONE'],
  },
  {
    division: 'Rangpur',
    district: 'Kurigram',
    upazilas: ['Rowmari', 'Chilmari', 'Ulipur', 'Char Rajibpur', 'Nageshwari', 'Bhurungamari'],
    lat: 25.8072,
    lng: 89.6295,
    primaryRisks: ['FLOOD', 'RIVER_EROSION'],
  },
  {
    division: 'Khulna',
    district: 'Satkhira',
    upazilas: ['Shyamnagar', 'Assasuni', 'Kaliganj', 'Debhata', 'Tala'],
    lat: 22.7185,
    lng: 89.0705,
    primaryRisks: ['CYCLONE', 'FLOOD'],
  },
  {
    division: 'Khulna',
    district: 'Khulna',
    upazilas: ['Dacope', 'Koyra', 'Paikgachha', 'Batiaghata', 'Rupsha'],
    lat: 22.8456,
    lng: 89.5403,
    primaryRisks: ['CYCLONE', 'FLOOD'],
  },
  {
    division: 'Barisal',
    district: 'Bhola',
    upazilas: ['Char Fasson', 'Manpura', 'Lalmohan', 'Tazumuddin', 'Borhanuddin'],
    lat: 22.6859,
    lng: 90.6481,
    primaryRisks: ['CYCLONE', 'RIVER_EROSION'],
  },
  {
    division: 'Chittagong',
    district: "Cox's Bazar",
    upazilas: ['Teknaf', 'Kutubdia', 'Maheshkhali', 'Ramu', 'Ukhia', 'Chakaria'],
    lat: 21.4272,
    lng: 92.0058,
    primaryRisks: ['LANDSLIDE', 'CYCLONE', 'FLASH_FLOOD'],
  },
  {
    division: 'Rajshahi',
    district: 'Sirajganj',
    upazilas: ['Kazipur', 'Chauhali', 'Shahjadpur', 'Belkuchi', 'Tarash'],
    lat: 24.4534,
    lng: 89.7008,
    primaryRisks: ['RIVER_EROSION', 'FLOOD'],
  },
  {
    division: 'Mymensingh',
    district: 'Netrokona',
    upazilas: ['Kalmakanda', 'Durgapur', 'Mohanganj', 'Madan', 'Khaliajuri'],
    lat: 24.8837,
    lng: 90.7279,
    primaryRisks: ['FLASH_FLOOD', 'FLOOD'],
  },
];

function generateLocation(hub: DistrictHub, specificAddress?: string): LocationInfo {
  const upazila = randChoice(hub.upazilas);
  const latJitter = (seededRandom() - 0.5) * 0.12;
  const lngJitter = (seededRandom() - 0.5) * 0.12;
  return {
    division: hub.division,
    district: hub.district,
    upazila,
    latitude: Math.round((hub.lat + latJitter) * 10000) / 10000,
    longitude: Math.round((hub.lng + lngJitter) * 10000) / 10000,
    address: specificAddress || `Ward ${randInt(1, 9)}, ${upazila}, ${hub.district}`,
    landmark: randChoice(['Near Upazila Health Complex', 'Near Union Parishad Bhaban', 'Beside High School', 'Embankment Point', 'Bazaar Ghat']),
  };
}

// Bangladeshi names pool
const BANGLA_FIRST_NAMES = [
  'Md. Rafiqul', 'Abdul', 'Fatima', 'Sultana', 'Tanvir', 'Farzana', 'Shakib', 'Nusrat',
  'Mohammad', 'Taslima', 'Ashraful', 'Shamima', 'Habibur', 'Rokeya', 'Kazi', 'Anisur',
  'Monirul', 'Nasrin', 'Sharif', 'Jannatul', 'Jahangir', 'Mehedi', 'Zannat', 'Kamrul',
  'Laila', 'Mustafizur', 'Ayesha', 'Saiful', 'Hosne Ara', 'Rezaul', 'Sabrina', 'Tariqul',
];

const BANGLA_LAST_NAMES = [
  'Islam', 'Rahman', 'Begum', 'Hossain', 'Ahmed', 'Khatun', 'Chowdhury', 'Khan',
  'Akter', 'Hasan', 'Alam', 'Sultana', 'Uddin', 'Parveen', 'Miah', 'Ali',
  'Ferdous', 'Sarker', 'Bhuiyan', 'Mollah', 'Tarafdar', 'Sikder', 'Howlader',
];

function generateBangladeshiName(): string {
  return `${randChoice(BANGLA_FIRST_NAMES)} ${randChoice(BANGLA_LAST_NAMES)}`;
}

function generateBangladeshiPhone(seedNum: number): string {
  const prefixes = ['017', '018', '019', '016', '015', '013'];
  const prefix = prefixes[seedNum % prefixes.length];
  const rest = String(10000000 + ((seedNum * 9301 + 49297) % 89999999)).slice(1, 9);
  return `+88${prefix}${rest}`;
}

// ============================================================================
// 3. ORGANIZATIONS (8 realistic organizations)
// ============================================================================

export const seedOrganizations: Organization[] = [
  {
    id: 'org-bdrcs',
    name: 'Bangladesh Red Crescent Society (BDRCS)',
    code: 'BDRCS',
    type: 'GOVERNMENT',
    registrationNumber: 'BDRCS-ACT-1973',
    contactPerson: 'Kazi Mahbubur Rahman',
    contactEmail: 'disaster.response@redcrescent.org.bd',
    contactPhone: '+8801711000003',
    address: '684-686 Red Crescent Sarak, Bara Moghbazar, Dhaka 1217',
    district: 'Dhaka',
    division: 'Dhaka',
    headquarters: {
      latitude: 23.7508,
      longitude: 90.4049,
      division: 'Dhaka',
      district: 'Dhaka',
      upazila: 'Ramna',
      address: '684-686 Red Crescent Sarak, Dhaka',
    },
    verified: true,
    status: 'ACTIVE',
    capabilities: ['Search & Rescue', 'Emergency Relief Kits', 'First Aid Trauma', 'Water Purification', 'Disaster Shelters'],
    activePersonnel: 450,
    createdAt: '2020-01-01T00:00:00.000Z',
    updatedAt: '2026-11-20T10:00:00.000Z',
  },
  {
    id: 'org-cpp',
    name: 'Cyclone Preparedness Programme (CPP)',
    code: 'CPP',
    type: 'GOVERNMENT',
    registrationNumber: 'CPP-MoDMR-1972',
    contactPerson: 'Ahmadul Haque',
    contactEmail: 'operations@cpp.gov.bd',
    contactPhone: '+8801711223344',
    address: 'Disaster Management Bhaban, Bir Uttam AK Khandakar Road, Mohakhali, Dhaka',
    district: 'Dhaka',
    division: 'Dhaka',
    headquarters: {
      latitude: 23.7788,
      longitude: 90.4031,
      division: 'Dhaka',
      district: 'Dhaka',
      upazila: 'Gulshan',
      address: 'Mohakhali, Dhaka',
    },
    verified: true,
    status: 'ACTIVE',
    capabilities: ['Early Warning Systems', 'Coastal Evacuation', 'Cyclone Shelter Management', 'Megaphone Early Warning'],
    activePersonnel: 650,
    createdAt: '2020-01-01T00:00:00.000Z',
    updatedAt: '2026-11-21T08:30:00.000Z',
  },
  {
    id: 'org-brac',
    name: 'BRAC Humanitarian Crisis Management Programme (HCMP)',
    code: 'BRAC',
    type: 'NGO',
    registrationNumber: 'NGOAB-REG-0001',
    contactPerson: 'Dr. Akramul Islam',
    contactEmail: 'humanitarian@brac.net',
    contactPhone: '+8801730055112',
    address: 'BRAC Centre, 75 Mohakhali, Dhaka 1212',
    district: 'Dhaka',
    division: 'Dhaka',
    headquarters: {
      latitude: 23.7779,
      longitude: 90.4065,
      division: 'Dhaka',
      district: 'Dhaka',
      upazila: 'Gulshan',
      address: 'BRAC Centre, 75 Mohakhali, Dhaka',
    },
    verified: true,
    status: 'ACTIVE',
    capabilities: ['Emergency Cash & Voucher', 'WASH Logistics', 'Temporary Learning Centres', 'Child Friendly Spaces', 'Food Rations'],
    activePersonnel: 520,
    createdAt: '2020-03-15T00:00:00.000Z',
    updatedAt: '2026-11-22T04:00:00.000Z',
  },
  {
    id: 'org-fscd',
    name: 'Bangladesh Fire Service and Civil Defence (FSCD)',
    code: 'FSCD',
    type: 'GOVERNMENT',
    registrationNumber: 'FSCD-MOHA-GOV',
    contactPerson: 'Lt. Col. Zillur Rahman',
    contactEmail: 'dg@fireservice.gov.bd',
    contactPhone: '+8801713038181',
    address: 'FSCD Headquarters, Kazi Nazrul Islam Avenue, Siddique Bazar, Dhaka',
    district: 'Dhaka',
    division: 'Dhaka',
    headquarters: {
      latitude: 23.7226,
      longitude: 90.4087,
      division: 'Dhaka',
      district: 'Dhaka',
      upazila: 'Kotwali',
      address: 'Siddique Bazar, Dhaka',
    },
    verified: true,
    status: 'ACTIVE',
    capabilities: ['Deep Water Rescue', 'Inflatable Boats', 'Underwater Divers', 'Heavy Debris Clearance', 'Ambulance Evacuation'],
    activePersonnel: 800,
    createdAt: '2019-01-01T00:00:00.000Z',
    updatedAt: '2026-11-22T06:15:00.000Z',
  },
  {
    id: 'org-ddm',
    name: 'Department of Disaster Management (DDM / MoDMR)',
    code: 'DDM',
    type: 'GOVERNMENT',
    registrationNumber: 'DDM-BD-GOV-01',
    contactPerson: 'Rezaul Karim, Joint Secretary',
    contactEmail: 'director.relief@ddm.gov.bd',
    contactPhone: '+8801712345678',
    address: '92-93 Mohakhali C/A, Dhaka 1212',
    district: 'Dhaka',
    division: 'Dhaka',
    headquarters: {
      latitude: 23.7781,
      longitude: 90.4035,
      division: 'Dhaka',
      district: 'Dhaka',
      upazila: 'Gulshan',
      address: 'Mohakhali C/A, Dhaka',
    },
    verified: true,
    status: 'ACTIVE',
    capabilities: ['National Grain Stockpile Allocation', 'VGF & GR Cash', 'District Emergency Coordination', 'Helicopter Airdrop Logistics'],
    activePersonnel: 310,
    createdAt: '2019-05-10T00:00:00.000Z',
    updatedAt: '2026-11-22T09:00:00.000Z',
  },
  {
    id: 'org-wfp',
    name: 'UN World Food Programme (WFP) Bangladesh',
    code: 'WFP',
    type: 'INTERNATIONAL',
    registrationNumber: 'UN-WFP-BGD-004',
    contactPerson: 'Domenico Scalpelli',
    contactEmail: 'bangladesh.emergency@wfp.org',
    contactPhone: '+8801711595152',
    address: 'UN Offices, IDB Bhaban, Sher-e-Bangla Nagar, Dhaka',
    district: 'Dhaka',
    division: 'Dhaka',
    headquarters: {
      latitude: 23.7765,
      longitude: 90.3804,
      division: 'Dhaka',
      district: 'Dhaka',
      upazila: 'Agargaon',
      address: 'IDB Bhaban, Agargaon, Dhaka',
    },
    verified: true,
    status: 'ACTIVE',
    capabilities: ['High-Energy Biscuits', 'Fortified Rice', 'Air & River Logistics', 'Emergency Satellite Comms'],
    activePersonnel: 220,
    createdAt: '2020-02-01T00:00:00.000Z',
    updatedAt: '2026-11-21T18:00:00.000Z',
  },
  {
    id: 'org-oxfam',
    name: 'Oxfam in Bangladesh',
    code: 'OXFAM',
    type: 'INTERNATIONAL',
    registrationNumber: 'NGOAB-OXF-0012',
    contactPerson: 'Ashish Damle',
    contactEmail: 'response.bangladesh@oxfam.org',
    contactPhone: '+8801713012398',
    address: 'House 4, Road 3, Block A, Banani, Dhaka',
    district: 'Dhaka',
    division: 'Dhaka',
    headquarters: {
      latitude: 23.7937,
      longitude: 90.4043,
      division: 'Dhaka',
      district: 'Dhaka',
      upazila: 'Banani',
      address: 'Banani, Dhaka',
    },
    verified: true,
    status: 'ACTIVE',
    capabilities: ['Solar Water Desalination', 'Emergency Latrines', 'Dignity Kits for Women', 'WASH Engineering'],
    activePersonnel: 180,
    createdAt: '2020-04-10T00:00:00.000Z',
    updatedAt: '2026-11-21T12:00:00.000Z',
  },
  {
    id: 'org-sajida',
    name: 'Sajida Foundation Emergency Disaster Unit',
    code: 'SAJIDA',
    type: 'NGO',
    registrationNumber: 'NGOAB-SAJ-0089',
    contactPerson: 'Zahida Fizza Kabir',
    contactEmail: 'disaster@sajida.org',
    contactPhone: '+8801730332211',
    address: 'House 22, Road 99, Gulshan 2, Dhaka',
    district: 'Dhaka',
    division: 'Dhaka',
    headquarters: {
      latitude: 23.7925,
      longitude: 90.4167,
      division: 'Dhaka',
      district: 'Dhaka',
      upazila: 'Gulshan',
      address: 'Gulshan 2, Dhaka',
    },
    verified: true,
    status: 'ACTIVE',
    capabilities: ['Mobile Healthcare Clinics', 'Telemedicine Doctors', 'ORS & Waterborne Disease Control', 'Community Kitchens'],
    activePersonnel: 160,
    createdAt: '2021-01-01T00:00:00.000Z',
    updatedAt: '2026-11-22T05:30:00.000Z',
  },
];

// ============================================================================
// 4. SHELTERS (25 authentic shelters)
// ============================================================================

const SHELTER_NAME_TEMPLATES = [
  'Govt. High School Cyclone & Flood Shelter',
  'Multipurpose Cyclone Center (Mujib Killa)',
  'Upazila Model College Shelter',
  'Central Girls High School Relief Camp',
  'Union Parishad Bhaban Temporary Refuge',
  'Alia Madrasah & Cyclone Shelter',
  'Community Health & Evacuation Complex',
];

function createInternalShelters(): Shelter[] {
  const shelters: Shelter[] = [];
  let idCounter = 1;

  for (let i = 0; i < BANGLADESH_HOTSPOTS.length; i++) {
    const hub = BANGLADESH_HOTSPOTS[i];
    // Generate 2 or 3 shelters per hub
    const sheltersForHub = i < 3 ? 3 : 2;

    for (let j = 0; j < sheltersForHub; j++) {
      const upazila = hub.upazilas[j % hub.upazilas.length];
      const template = SHELTER_NAME_TEMPLATES[(i * 3 + j) % SHELTER_NAME_TEMPLATES.length];
      const shelterName = `${upazila} ${template}`;
      const capacity = randInt(400, 2200);
      // Realistic occupancy below capacity
      const occupancyRatio = randChoice([0.35, 0.55, 0.72, 0.88, 0.94]);
      const currentOccupancy = Math.min(capacity, Math.round(capacity * occupancyRatio));
      const availableSpace = capacity - currentOccupancy;

      const shelterType: ShelterType = randChoice([
        'CYCLONE_SHELTER',
        'SCHOOL',
        'COLLEGE',
        'COMMUNITY_CENTER',
        'TEMPORARY_CAMP',
        'MOSQUE_MADRASAH',
      ]);

      const status =
        currentOccupancy >= capacity
          ? 'FULL'
          : occupancyRatio >= 0.85
          ? 'NEAR_CAPACITY'
          : 'OPEN';

      const managerName = generateBangladeshiName();
      const managerPhone = generateBangladeshiPhone(100 + idCounter);

      shelters.push({
        id: `shelter-${String(idCounter).padStart(3, '0')}`,
        name: shelterName,
        code: `SH-${hub.district.slice(0, 3).toUpperCase()}-${String(idCounter).padStart(2, '0')}`,
        type: shelterType,
        location: {
          latitude: Math.round((hub.lat + (j * 0.04 - 0.05)) * 10000) / 10000,
          longitude: Math.round((hub.lng + (j * 0.04 - 0.05)) * 10000) / 10000,
          division: hub.division,
          district: hub.district,
          upazila,
          address: `${upazila} Sadar Point, ${hub.district}`,
          landmark: 'Beside Main Embankment Road',
        },
        capacity,
        currentOccupancy,
        availableSpace,
        status,
        managerId: `user-mgr-${idCounter}`,
        managerName,
        managerPhone,
        facilities: {
          waterSupply: true,
          sanitation: true,
          medicalPost: seededRandom() > 0.3,
          electricity: seededRandom() > 0.2,
          solarPower: seededRandom() > 0.15,
          disabledAccess: seededRandom() > 0.4,
          separateRoomsWomen: true,
          cookingFacilities: true,
          livestockShelter: seededRandom() > 0.5,
        },
        contactPerson: managerName,
        contactPhone: managerPhone,
        livestockCapacity: randInt(50, 400),
        currentLivestock: randInt(20, 250),
        district: hub.district,
        upazila,
        createdAt: '2024-06-01T00:00:00.000Z',
        updatedAt: randPastTimestamp(24),
      });

      idCounter++;
    }
  }

  return shelters.slice(0, 25);
}

export const seedShelters = createInternalShelters();

export function generateSeedShelters(): Shelter[] {
  return JSON.parse(JSON.stringify(seedShelters));
}

// ============================================================================
// 5. VOLUNTEERS (100 distinct volunteers)
// ============================================================================

const VOLUNTEER_SKILLS_POOL = [
  'First Aid & CPR',
  'Swift Water Rescue',
  'Engine Boat Pilot',
  'Swimmer Level 3',
  'Medical Nursing',
  'Drone Reconnaissance',
  'Amateur Radio (HAM)',
  'Food Rations Logistics',
  'Crowd Management',
  'Child Psycho-social Support',
  'Electric Generator Maintenance',
  'Emergency Shelter Setup',
];

function createInternalVolunteers(): Volunteer[] {
  const volunteers: Volunteer[] = [];
  const bloodGroups: Volunteer['bloodGroup'][] = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

  for (let i = 1; i <= 100; i++) {
    const hub = BANGLADESH_HOTSPOTS[i % BANGLADESH_HOTSPOTS.length];
    const upazila = hub.upazilas[i % hub.upazilas.length];
    const name = generateBangladeshiName();
    const cleanEmail = `${name.toLowerCase().replace(/[^a-z]/g, '.')}.${i}@reliefvolunteer.bd`;
    const skillsCount = randInt(2, 4);
    const skills = randSubset(VOLUNTEER_SKILLS_POOL, skillsCount);
    const status = randChoice<Volunteer['status']>(['AVAILABLE', 'AVAILABLE', 'ON_DUTY', 'ON_DUTY', 'UNAVAILABLE']);
    const teamId = status === 'ON_DUTY' ? `team-${String(((i % 12) + 1)).padStart(2, '0')}` : undefined;
    const orgId = seedOrganizations[i % seedOrganizations.length].id;

    volunteers.push({
      id: `vol-${String(i).padStart(3, '0')}`,
      name,
      phone: generateBangladeshiPhone(200 + i),
      email: cleanEmail,
      role: 'VOLUNTEER',
      organizationId: orgId,
      teamId,
      skills,
      bloodGroup: randChoice(bloodGroups),
      district: hub.district,
      upazila,
      status,
      emergencyContact: generateBangladeshiPhone(800 + i),
      createdAt: '2025-01-10T00:00:00.000Z',
    });
  }

  return volunteers;
}

export const seedVolunteers = createInternalVolunteers();

export function generateSeedVolunteers(): Volunteer[] {
  return JSON.parse(JSON.stringify(seedVolunteers));
}

// ============================================================================
// 6. TEAMS (12 specialized field response teams)
// ============================================================================

function createInternalTeams(): Team[] {
  const teams: Team[] = [];
  const teamConfigs: { name: string; orgId: string; spec: Team['specialization']; vehicle: string }[] = [
    { name: 'Surma Rapid Water Rescue Alpha', orgId: 'org-fscd', spec: 'SEARCH_AND_RESCUE', vehicle: '3x Speedboats (Mercury 40HP)' },
    { name: 'Kushiyara Medical Evacuation Team', orgId: 'org-bdrcs', spec: 'MEDICAL_FIRST_AID', vehicle: '1x River Ambulance' },
    { name: 'Feni Embankment Breach Taskforce', orgId: 'org-brac', spec: 'FOOD_DISTRIBUTION', vehicle: '2x High-Chassis Heavy Trucks' },
    { name: 'Sunamganj Haor Relief Flotilla', orgId: 'org-bdrcs', spec: 'BOAT_OPERATIONS', vehicle: '4x Traditional Engine Trawlers' },
    { name: 'Noakhali Coast Guard & Cyclone Unit', orgId: 'org-cpp', spec: 'SHELTER_SUPPORT', vehicle: '2x 4WD Land Cruisers' },
    { name: 'Kurigram Brahmaputra Char Lifeline', orgId: 'org-wfp', spec: 'LOGISTICS', vehicle: '1x Heavy Cargo Barge' },
    { name: 'Coxs Bazar Hill Landslide Rescue 1', orgId: 'org-fscd', spec: 'SEARCH_AND_RESCUE', vehicle: '1x Heavy Excavator Support & ATV' },
    { name: 'Satkhira Sundarbans Cyclone Squad', orgId: 'org-cpp', spec: 'BOAT_OPERATIONS', vehicle: '2x Fibre-Glass Patrol Launches' },
    { name: 'Dacope Saline Water Purification Unit', orgId: 'org-oxfam', spec: 'WATER_SANITATION', vehicle: '1x Mobile Desalination Rig' },
    { name: 'Netrokona Haor Emergency Medicals', orgId: 'org-sajida', spec: 'MEDICAL_FIRST_AID', vehicle: '1x Mobile Clinic Boat' },
    { name: 'Sirajganj Jamuna Erosion Response', orgId: 'org-ddm', spec: 'LOGISTICS', vehicle: '2x Medium Dump Trucks' },
    { name: 'Chittagong Urban Waterlogging Rapid', orgId: 'org-fscd', spec: 'SEARCH_AND_RESCUE', vehicle: '2x Zodiac Inflatable Dinghies' },
  ];

  for (let i = 0; i < teamConfigs.length; i++) {
    const config = teamConfigs[i];
    const hub = BANGLADESH_HOTSPOTS[i % BANGLADESH_HOTSPOTS.length];
    const leader = seedVolunteers[i * 4];
    const memberIds = seedVolunteers.slice(i * 4, i * 4 + 6).map((v) => v.id);

    teams.push({
      id: `team-${String(i + 1).padStart(2, '0')}`,
      name: config.name,
      organizationId: config.orgId,
      teamLeaderId: leader.id,
      teamLeaderName: leader.name,
      teamLeaderPhone: leader.phone,
      memberCount: memberIds.length,
      specialization: config.spec,
      status: randChoice<Team['status']>(['DEPLOYED', 'DEPLOYED', 'STANDBY', 'RESTING']),
      currentLocation: generateLocation(hub),
      assignedIncidentId: `inc-${String((i % 15) + 1).padStart(3, '0')}`,
      memberIds,
      vehicleOrBoatAssigned: config.vehicle,
      createdAt: '2026-05-01T00:00:00.000Z',
      updatedAt: randPastTimestamp(12),
    });
  }

  return teams;
}

export const seedTeams = createInternalTeams();

export function generateSeedTeams(): Team[] {
  return JSON.parse(JSON.stringify(seedTeams));
}

// ============================================================================
// 7. INCIDENTS (55 realistic incidents across Bangladesh)
// ============================================================================

function createInternalIncidents(): Incident[] {
  const incidents: Incident[] = [];

  const incidentTitles: Record<string, string[]> = {
    FLASH_FLOOD: [
      'Surma River Flash Flood Inundation',
      'Kushiyara Basin Torrential Overflow',
      'Muhuri River Embankment Breach',
      'Sompesshwari River Overflow in Durgapur',
      'Jadukata Flash Flood from Meghalaya Hills',
    ],
    FLOOD: [
      'Brahmaputra Basin Severe Monsoon Inundation',
      'Jamuna River High-Level Flooding',
      'Teesta River Basin Inundation',
      'Haor Lowland Complete Water Ingress',
      'Dakatia River Submersion of Low-Lying Char Areas',
    ],
    CYCLONE: [
      'Severe Cyclonic Storm Tidal Ingress',
      'Coastal Storm Surge & Embankment Breach',
      'Tropical Cyclone Windstorm & Coastal Surge',
      'Low Depression High Tide Inundation',
    ],
    LANDSLIDE: [
      'Monsoon Hill Collapse Trapping Settlements',
      'Heavy Rainfall Induced Landslide on Hilly Roads',
      'Erosion Landslide Threatening Refugee Settlement',
    ],
    RIVER_EROSION: [
      'Sudden Jamuna Riverbank Slumping',
      'Padma River Massive Bank Erosion',
      'Meghna Estuary Erosion Inundating Villages',
    ],
    WATERLOGGING: [
      'Protracted Urban & Sub-Urban Waterlogging',
      'Stagnant Floodwater Disease Outbreak Risk',
      'Canal Choking Induced Flash Waterlogging',
    ],
  };

  const severityPool: SeverityLevel[] = ['CRITICAL', 'HIGH', 'HIGH', 'MEDIUM', 'LOW'];

  // Canonical deterministic status assignments for the 55 incidents:
  // Exactly 31 active (16 RESPONDING + 9 REPORTED + 6 VERIFIED) and 24 closed (13 CONTAINED + 11 RESOLVED)
  const canonicalStatuses: Incident['status'][] = [
    'CONTAINED', 'CONTAINED', 'CONTAINED', 'REPORTED', 'CONTAINED',
    'CONTAINED', 'RESOLVED', 'RESOLVED', 'CONTAINED', 'VERIFIED',
    'CONTAINED', 'RESPONDING', 'RESOLVED', 'VERIFIED', 'RESOLVED',
    'REPORTED', 'RESPONDING', 'RESPONDING', 'RESPONDING', 'RESPONDING',
    'REPORTED', 'RESOLVED', 'CONTAINED', 'RESPONDING', 'REPORTED',
    'VERIFIED', 'RESOLVED', 'RESOLVED', 'RESOLVED', 'VERIFIED',
    'CONTAINED', 'RESPONDING', 'VERIFIED', 'REPORTED', 'VERIFIED',
    'REPORTED', 'RESOLVED', 'RESPONDING', 'RESOLVED', 'CONTAINED',
    'RESPONDING', 'RESOLVED', 'CONTAINED', 'CONTAINED', 'RESPONDING',
    'RESPONDING', 'REPORTED', 'REPORTED', 'RESPONDING', 'RESPONDING',
    'CONTAINED', 'RESPONDING', 'REPORTED', 'RESPONDING', 'RESPONDING'
  ];

  for (let i = 1; i <= 55; i++) {
    const hub = BANGLADESH_HOTSPOTS[(i - 1) % BANGLADESH_HOTSPOTS.length];
    const riskType = randChoice(hub.primaryRisks);
    const titlePool = incidentTitles[riskType] || incidentTitles.FLOOD;
    const upazila = hub.upazilas[(i - 1) % hub.upazilas.length];
    const title = `${titlePool[(i - 1) % titlePool.length]} - ${upazila}`;
    const severity = randChoice(severityPool);
    const status = canonicalStatuses[(i - 1) % canonicalStatuses.length];

    const affectedPeopleCount =
      severity === 'CRITICAL'
        ? randInt(5000, 45000)
        : severity === 'HIGH'
        ? randInt(1500, 12000)
        : severity === 'MEDIUM'
        ? randInt(400, 3000)
        : randInt(100, 800);

    const displacedCount = Math.round(affectedPeopleCount * randChoice([0.3, 0.45, 0.6, 0.75]));
    const casualtiesCount = severity === 'CRITICAL' ? randInt(1, 14) : randInt(0, 3);
    const injuredCount = severity === 'CRITICAL' ? randInt(15, 120) : randInt(0, 30);
    const reportedAt = randPastTimestamp(72);
    const isClosed = status === 'RESOLVED' || status === 'CONTAINED';

    const location = generateLocation(hub, `Ward ${randInt(1, 9)}, ${upazila}, ${hub.district}`);

    // Assign 1 or 2 teams if active
    const assignedTeamIds: string[] = [];
    if (status === 'RESPONDING') {
      assignedTeamIds.push(`team-${String(((i % 12) + 1)).padStart(2, '0')}`);
      if (severity === 'CRITICAL') {
        assignedTeamIds.push(`team-${String((((i + 1) % 12) + 1)).padStart(2, '0')}`);
      }
    }

    const initialIncident: Incident = {
      id: `inc-${String(i).padStart(3, '0')}`,
      title,
      description: `Disaster event affecting ${upazila} in ${hub.district}. Water level reported at dangerous margins, with ${affectedPeopleCount} people affected and ${displacedCount} displaced needing urgent food, water, and shelter support.`,
      type: riskType,
      severity,
      status,
      location,
      affectedPeopleCount,
      displacedCount,
      casualtiesCount,
      injuredCount,
      reportedBy: generateBangladeshiName(),
      reporterPhone: generateBangladeshiPhone(300 + i),
      reportedAt,
      verifiedAt: status !== 'REPORTED' ? randPastTimestamp(24) : undefined,
      verifiedBy: status !== 'REPORTED' ? 'Brigadier Gen. Tariqul Islam' : undefined,
      assignedTeamIds,
      priorityScore: 0,
      waterLevelMeters: randChoice([1.2, 1.8, 2.4, 3.1, 0.8]),
      tags: [riskType.toLowerCase(), hub.district.toLowerCase(), upazila.toLowerCase(), severity.toLowerCase()],
      createdAt: reportedAt,
      updatedAt: randPastTimestamp(12),
    };

    // Calculate priority score deterministically
    initialIncident.priorityScore = calculateIncidentPriority(
      initialIncident,
      new Date(BASE_TIMESTAMP)
    );

    incidents.push(initialIncident);
  }

  return incidents;
}

export const seedIncidents = createInternalIncidents();

export function generateSeedIncidents(): Incident[] {
  return JSON.parse(JSON.stringify(seedIncidents));
}

// ============================================================================
// 8. EMERGENCY REQUESTS (125 realistic requests)
// ============================================================================

function createInternalEmergencyRequests(): EmergencyRequest[] {
  const requests: EmergencyRequest[] = [];

  const categories: RequestCategory[] = [
    'DRY_FOOD',
    'DRINKING_WATER',
    'COOKED_FOOD',
    'MEDICAL_AID',
    'RESCUE_EVACUATION',
    'SHELTER_KIT',
    'BABY_CARE',
    'HYGIENE_KIT',
    'POWER_LIGHTING',
    'CLOTHING',
  ];

  const severityPool: SeverityLevel[] = ['CRITICAL', 'HIGH', 'HIGH', 'MEDIUM', 'LOW'];

  // Canonical deterministic urgency and status assignments for the 125 emergency requests:
  // Exactly 15 Critical unresolved requests, 73 pending/acknowledged requests, 100% deterministic between SSR & Client
  const canonicalUrgencies: UrgencyLevel[] = [
    "LOW","CRITICAL","LOW","HIGH","LOW","LOW","MEDIUM","LOW","LOW","LOW","HIGH","HIGH","MEDIUM","MEDIUM","HIGH",
    "LOW","MEDIUM","HIGH","MEDIUM","CRITICAL","HIGH","MEDIUM","HIGH","LOW","MEDIUM","HIGH","LOW","MEDIUM","LOW",
    "HIGH","MEDIUM","MEDIUM","HIGH","LOW","HIGH","CRITICAL","MEDIUM","CRITICAL","CRITICAL","MEDIUM","MEDIUM",
    "CRITICAL","HIGH","MEDIUM","HIGH","MEDIUM","HIGH","MEDIUM","CRITICAL","HIGH","HIGH","HIGH","LOW","MEDIUM",
    "CRITICAL","HIGH","HIGH","MEDIUM","HIGH","HIGH","LOW","CRITICAL","CRITICAL","LOW","LOW","MEDIUM","CRITICAL",
    "HIGH","MEDIUM","HIGH","HIGH","CRITICAL","HIGH","CRITICAL","HIGH","CRITICAL","HIGH","MEDIUM","CRITICAL","LOW",
    "MEDIUM","CRITICAL","MEDIUM","HIGH","HIGH","HIGH","HIGH","MEDIUM","LOW","LOW","CRITICAL","CRITICAL","CRITICAL",
    "LOW","HIGH","LOW","MEDIUM","MEDIUM","MEDIUM","HIGH","LOW","LOW","MEDIUM","CRITICAL","MEDIUM","HIGH","HIGH",
    "HIGH","MEDIUM","HIGH","HIGH","LOW","CRITICAL","HIGH","LOW","LOW","MEDIUM","HIGH","LOW","HIGH","LOW","HIGH",
    "CRITICAL","MEDIUM","MEDIUM"
  ];

  const canonicalStatuses: EmergencyRequest['status'][] = [
    "PENDING","PENDING","FULFILLED","IN_PROGRESS","IN_PROGRESS","PENDING","IN_PROGRESS","PENDING","FULFILLED","PENDING",
    "ACKNOWLEDGED","FULFILLED","IN_PROGRESS","FULFILLED","IN_PROGRESS","FULFILLED","PENDING","PENDING","FULFILLED","FULFILLED",
    "PENDING","PENDING","FULFILLED","IN_PROGRESS","PENDING","FULFILLED","PENDING","ACKNOWLEDGED","ACKNOWLEDGED","PENDING",
    "PENDING","PENDING","ACKNOWLEDGED","FULFILLED","FULFILLED","FULFILLED","FULFILLED","ACKNOWLEDGED","FULFILLED","FULFILLED",
    "IN_PROGRESS","PENDING","PENDING","ACKNOWLEDGED","IN_PROGRESS","FULFILLED","FULFILLED","IN_PROGRESS","PENDING","PENDING",
    "PENDING","PENDING","PENDING","IN_PROGRESS","FULFILLED","IN_PROGRESS","ACKNOWLEDGED","ACKNOWLEDGED","IN_PROGRESS","FULFILLED",
    "PENDING","ACKNOWLEDGED","PENDING","FULFILLED","ACKNOWLEDGED","ACKNOWLEDGED","PENDING","PENDING","FULFILLED","PENDING",
    "ACKNOWLEDGED","PENDING","ACKNOWLEDGED","PENDING","ACKNOWLEDGED","ACKNOWLEDGED","ACKNOWLEDGED","ACKNOWLEDGED","FULFILLED","ACKNOWLEDGED",
    "FULFILLED","IN_PROGRESS","IN_PROGRESS","ACKNOWLEDGED","PENDING","PENDING","ACKNOWLEDGED","IN_PROGRESS","IN_PROGRESS","PENDING",
    "ACKNOWLEDGED","PENDING","ACKNOWLEDGED","PENDING","PENDING","PENDING","IN_PROGRESS","PENDING","IN_PROGRESS","IN_PROGRESS",
    "ACKNOWLEDGED","PENDING","PENDING","FULFILLED","PENDING","ACKNOWLEDGED","ACKNOWLEDGED","IN_PROGRESS","FULFILLED","FULFILLED",
    "ACKNOWLEDGED","PENDING","PENDING","IN_PROGRESS","PENDING","PENDING","PENDING","IN_PROGRESS","ACKNOWLEDGED","ACKNOWLEDGED",
    "IN_PROGRESS","IN_PROGRESS","FULFILLED","IN_PROGRESS","PENDING"
  ];

  for (let i = 1; i <= 125; i++) {
    const incidentIndex = (i - 1) % seedIncidents.length;
    const parentIncident = seedIncidents[incidentIndex];
    const hub = BANGLADESH_HOTSPOTS.find((h) => h.district === parentIncident.location.district) || BANGLADESH_HOTSPOTS[0];
    const category = categories[(i - 1) % categories.length];
    const urgency = canonicalUrgencies[(i - 1) % canonicalUrgencies.length];
    const severity = randChoice(severityPool);
    const status = canonicalStatuses[(i - 1) % canonicalStatuses.length];
    const requesterName = generateBangladeshiName();
    const requesterPhone = generateBangladeshiPhone(400 + i);

    const affectedPeopleCount =
      urgency === 'CRITICAL'
        ? randInt(60, 450)
        : urgency === 'HIGH'
        ? randInt(25, 120)
        : urgency === 'MEDIUM'
        ? randInt(10, 40)
        : randInt(4, 15);

    const infantsCount = Math.max(0, Math.round(affectedPeopleCount * 0.12));
    const elderlyCount = Math.max(0, Math.round(affectedPeopleCount * 0.15));
    const pregnantWomenCount = randInt(0, 3);
    const requestedAt = randPastTimestamp(48);

    const categoryDescriptions: Record<RequestCategory, string> = {
      DRY_FOOD: `Urgent need for Chira, Gur, and High Energy Biscuits. Entire village cut off by water for 3 days.`,
      DRINKING_WATER: `Tube wells submerged under saline/flood water. People drinking contaminated water, diarrhea outbreak imminent.`,
      COOKED_FOOD: `Community shelter holding displaced families with zero cooking fuel or dry firewood. Ready cooked meals requested.`,
      MEDICAL_AID: `Multiple elderly persons and children suffering from fever, dysentery, and fungal infections. Need emergency saline and antibiotics.`,
      RESCUE_EVACUATION: `18 people including children and elderly stranded on rooftop as water is rising 2 inches per hour. Immediate boat required.`,
      SHELTER_KIT: `Tin roofs blown off during storm surge. Tarpaulins, bamboo poles, and ropes needed to pitch emergency shelters.`,
      BABY_CARE: `Lactating mothers malnourished, 14 infants crying without milk formula or warm clothing. Baby food packs desperately needed.`,
      HYGIENE_KIT: `Dignity and sanitary kits needed for women and adolescent girls staying in crowded makeshift shelter.`,
      POWER_LIGHTING: `Complete grid outage for 48 hours. Darkness causing security risks; emergency solar lamps and torches needed.`,
      CLOTHING: `All personal belongings washed away in river erosion. Dry saris, lungis, and blankets needed.`,
      OTHER: `Emergency transport coordination required to move patients to Upazila Health Complex.`,
    };

    const initialRequest: EmergencyRequest = {
      id: `req-${String(i).padStart(3, '0')}`,
      incidentId: parentIncident.id,
      requesterName,
      requesterPhone,
      alternativePhone: generateBangladeshiPhone(900 + i),
      location: {
        ...parentIncident.location,
        address: `Ghat ${randInt(1, 5)}, Village ${randChoice(['Dakkhinpur', 'Uttarpara', 'Char Majira', 'Beparipara', 'Miajipara'])}, ${parentIncident.location.upazila}`,
      },
      affectedPeopleCount,
      infantsCount,
      elderlyCount,
      pregnantWomenCount,
      category,
      details: categoryDescriptions[category],
      urgency,
      severity,
      status,
      priorityScore: 0,
      assignedOrganizationId: status !== 'PENDING' ? randChoice(seedOrganizations).id : undefined,
      allocatedResourceIds: [],
      requestedAt,
      fulfilledAt: status === 'FULFILLED' ? randPastTimestamp(6) : undefined,
      notes: urgency === 'CRITICAL' ? 'FLAGGED FOR FAST-TRACK BOAT RELIEF' : undefined,
      createdAt: requestedAt,
      updatedAt: randPastTimestamp(12),
    };

    initialRequest.priorityScore = calculateEmergencyRequestPriority(
      initialRequest,
      new Date(BASE_TIMESTAMP)
    );

    requests.push(initialRequest);
  }

  return requests;
}

export const seedEmergencyRequests = createInternalEmergencyRequests();

export function generateSeedEmergencyRequests(): EmergencyRequest[] {
  return JSON.parse(JSON.stringify(seedEmergencyRequests));
}

// ============================================================================
// 9. RESOURCES (530+ realistic disaster response inventory items)
// ============================================================================

interface ResourceArchetype {
  name: string;
  category: ResourceCategory;
  unit: string;
  minTotal: number;
  maxTotal: number;
  costBDT: number;
}

const RESOURCE_CATALOG: ResourceArchetype[] = [
  // FOOD
  { name: 'Miniket Emergency Relief Rice (25kg Bag)', category: 'FOOD', unit: 'bags', minTotal: 200, maxTotal: 3000, costBDT: 1750 },
  { name: 'Chira (Flattened Rice) Emergency Sacks (10kg)', category: 'FOOD', unit: 'sacks', minTotal: 300, maxTotal: 2500, costBDT: 650 },
  { name: 'Gur (Molasses) Sealed Pots (5kg)', category: 'FOOD', unit: 'pots', minTotal: 200, maxTotal: 1800, costBDT: 450 },
  { name: 'High Energy Biscuits - WFP Standard (Carton)', category: 'FOOD', unit: 'cartons', minTotal: 150, maxTotal: 1500, costBDT: 1200 },
  { name: 'Lentils (Musur Dal) 5kg Pack', category: 'FOOD', unit: 'packs', minTotal: 250, maxTotal: 2000, costBDT: 600 },
  { name: 'Fortified Baby Milk Formula & Cereal', category: 'FOOD', unit: 'tins', minTotal: 100, maxTotal: 800, costBDT: 950 },
  { name: 'RTE Cooked Meals (Khichuri Sealed Foil)', category: 'FOOD', unit: 'packets', minTotal: 500, maxTotal: 6000, costBDT: 85 },
  // WATER
  { name: 'Emergency Drinking Water 10L Jerrycan', category: 'WATER', unit: 'cans', minTotal: 300, maxTotal: 4000, costBDT: 150 },
  { name: 'Water Purification Tablets (WPT - Pack of 100)', category: 'WATER', unit: 'packs', minTotal: 500, maxTotal: 8000, costBDT: 120 },
  { name: 'Community Water Filter Unit (OXFAM 1000L)', category: 'WATER', unit: 'units', minTotal: 10, maxTotal: 60, costBDT: 35000 },
  { name: 'Bleaching Powder Disinfection Sack (25kg)', category: 'WATER', unit: 'sacks', minTotal: 50, maxTotal: 400, costBDT: 1400 },
  { name: 'Mobile RO Desalination Cartridge Set', category: 'WATER', unit: 'sets', minTotal: 15, maxTotal: 80, costBDT: 28000 },
  // MEDICAL
  { name: 'Oral Rehydration Salts (ORS) Carton (500 sachets)', category: 'MEDICAL', unit: 'cartons', minTotal: 100, maxTotal: 1200, costBDT: 2500 },
  { name: 'Disaster Trauma & First Aid Kit (BDRCS Standard)', category: 'MEDICAL', unit: 'kits', minTotal: 50, maxTotal: 600, costBDT: 4500 },
  { name: 'Polyvalent Snake Anti-Venom Vials', category: 'MEDICAL', unit: 'vials', minTotal: 20, maxTotal: 150, costBDT: 12000 },
  { name: 'Waterborne Disease Essential Antibiotics Pack', category: 'MEDICAL', unit: 'packs', minTotal: 100, maxTotal: 900, costBDT: 1800 },
  { name: 'Paracetamol & Antihistamine Pediatric Syrup Box', category: 'MEDICAL', unit: 'boxes', minTotal: 150, maxTotal: 1000, costBDT: 1100 },
  { name: 'Emergency Surgical Dressing & Antiseptic Box', category: 'MEDICAL', unit: 'boxes', minTotal: 80, maxTotal: 700, costBDT: 3200 },
  // SHELTER
  { name: 'Heavy Duty UV-Resistant Polyethylene Tarpaulin', category: 'SHELTER_MATERIAL', unit: 'pieces', minTotal: 200, maxTotal: 3500, costBDT: 1250 },
  { name: 'UNHCR/BDRCS Standard Family Tent (6-person)', category: 'SHELTER_MATERIAL', unit: 'tents', minTotal: 30, maxTotal: 350, costBDT: 18500 },
  { name: 'Emergency Relief Fleece Blanket', category: 'SHELTER_MATERIAL', unit: 'pieces', minTotal: 400, maxTotal: 5000, costBDT: 480 },
  { name: 'Long Lasting Insecticidal Mosquito Net (LLIN)', category: 'SHELTER_MATERIAL', unit: 'pieces', minTotal: 300, maxTotal: 4000, costBDT: 550 },
  { name: 'Bamboo Pole & Corrugated Sheet Repair Bundle', category: 'SHELTER_MATERIAL', unit: 'bundles', minTotal: 50, maxTotal: 500, costBDT: 4200 },
  // RESCUE
  { name: 'Inflatable Motorized Rescue Zodiac Boat', category: 'RESCUE_EQUIPMENT', unit: 'boats', minTotal: 4, maxTotal: 25, costBDT: 380000 },
  { name: 'Adult High-Buoyancy SOLAS Life Jacket', category: 'RESCUE_EQUIPMENT', unit: 'pieces', minTotal: 100, maxTotal: 1500, costBDT: 1800 },
  { name: 'Child Life Jacket with Whistle & Reflector', category: 'RESCUE_EQUIPMENT', unit: 'pieces', minTotal: 80, maxTotal: 1000, costBDT: 1500 },
  { name: 'Swift Water Dynamic Rescue Rope (100m Spool)', category: 'RESCUE_EQUIPMENT', unit: 'spools', minTotal: 30, maxTotal: 250, costBDT: 6500 },
  { name: 'Debris Clearance Stihl Chainsaw (Petrol)', category: 'RESCUE_EQUIPMENT', unit: 'units', minTotal: 10, maxTotal: 60, costBDT: 48000 },
  { name: 'Heavy Duty Megaphone with Emergency Siren', category: 'RESCUE_EQUIPMENT', unit: 'units', minTotal: 40, maxTotal: 400, costBDT: 3200 },
  // HYGIENE
  { name: 'Women & Adolescent Girls Dignity Kit', category: 'HYGIENE', unit: 'kits', minTotal: 150, maxTotal: 2200, costBDT: 1650 },
  { name: 'Family Hygiene Pack (Soap, Toothpaste, Detergent)', category: 'HYGIENE', unit: 'packs', minTotal: 200, maxTotal: 2800, costBDT: 850 },
  // POWER
  { name: 'Solar Rechargeable Lantern with Mobile USB Charger', category: 'POWER_LIGHTING', unit: 'units', minTotal: 100, maxTotal: 1600, costBDT: 1400 },
  { name: '5 kVA Portable Diesel Generator Unit', category: 'POWER_LIGHTING', unit: 'units', minTotal: 5, maxTotal: 40, costBDT: 85000 },
  { name: 'High-Power Waterproof Searchlight (Rechargeable)', category: 'POWER_LIGHTING', unit: 'units', minTotal: 50, maxTotal: 500, costBDT: 2800 },
  { name: 'Rugged Solar Power Bank 20,000mAh', category: 'POWER_LIGHTING', unit: 'units', minTotal: 60, maxTotal: 700, costBDT: 2400 },
];

function createInternalResources(): Resource[] {
  const resources: Resource[] = [];
  let resourceCounter = 1;

  // We have 8 organizations. We loop through each organization and each catalog item.
  // 8 orgs * 34 archetypes = 272 base items.
  // We can create two warehouse batches (e.g. Central Warehouse + Field Regional Warehouse) for each,
  // totaling 544 deterministic resource records meeting the "500+ resource records" requirement!
  const warehouseTiers = [
    { label: 'Central Strategic Depot', ratio: 0.65 },
    { label: 'Regional Field Warehouse', ratio: 0.35 },
  ];

  for (const org of seedOrganizations) {
    for (const archetype of RESOURCE_CATALOG) {
      for (let t = 0; t < warehouseTiers.length; t++) {
        const tier = warehouseTiers[t];
        const id = `res-${String(resourceCounter).padStart(4, '0')}`;
        const hub = BANGLADESH_HOTSPOTS[(resourceCounter - 1) % BANGLADESH_HOTSPOTS.length];

        const totalQuantity = Math.round(
          randInt(archetype.minTotal, archetype.maxTotal) * tier.ratio
        );

        // Deterministic allocation status
        // Some items are fully available, some partially allocated, a few exhausted
        const allocChance = seededRandom();
        let allocatedQuantity = 0;

        if (allocChance > 0.85) {
          // Partially allocated (40% - 80%)
          allocatedQuantity = Math.round(totalQuantity * randChoice([0.4, 0.55, 0.7, 0.85]));
        } else if (allocChance > 0.96) {
          // Fully exhausted
          allocatedQuantity = totalQuantity;
        } else if (allocChance > 0.5) {
          // Low allocation (5% - 25%)
          allocatedQuantity = Math.round(totalQuantity * randChoice([0.05, 0.12, 0.2]));
        }

        // Clamp
        allocatedQuantity = Math.min(allocatedQuantity, totalQuantity);
        const availableQuantity = totalQuantity - allocatedQuantity;

        let status: ResourceStatus = 'AVAILABLE';
        if (availableQuantity === 0) {
          status = 'EXHAUSTED';
        } else if (allocatedQuantity > 0) {
          status = allocatedQuantity >= totalQuantity * 0.9 ? 'ALLOCATED' : 'PARTIALLY_ALLOCATED';
        }

        const warehouseLocation: LocationInfo = {
          division: hub.division,
          district: hub.district,
          upazila: hub.upazilas[t % hub.upazilas.length],
          latitude: hub.lat,
          longitude: hub.lng,
          address: `${org.code} ${tier.label}, ${hub.district}`,
          landmark: 'Industrial Storage Compound',
        };

        resources.push({
          id,
          organizationId: org.id,
          name: `${archetype.name} - [${org.code}]`,
          category: archetype.category,
          unit: archetype.unit,
          totalQuantity,
          allocatedQuantity,
          availableQuantity,
          warehouseLocation,
          status,
          batchNumber: `BAT-2026-${String(resourceCounter).padStart(4, '0')}`,
          expiryDate:
            archetype.category === 'FOOD' || archetype.category === 'MEDICAL'
              ? '2027-12-31'
              : undefined,
          costPerUnitBDT: archetype.costBDT,
          createdAt: '2026-01-15T00:00:00.000Z',
          updatedAt: randPastTimestamp(24),
        });

        resourceCounter++;
      }
    }
  }

  return resources;
}

export const seedResources = createInternalResources();

export function generateSeedResources(): Resource[] {
  return JSON.parse(JSON.stringify(seedResources));
}

// ============================================================================
// 10. INITIAL RESOURCE ALLOCATIONS (Sample realistic audit entries)
// ============================================================================

function createInternalAllocations(): ResourceAllocation[] {
  const allocations: ResourceAllocation[] = [];
  const allocatedResources = seedResources.filter((r) => r.allocatedQuantity > 0).slice(0, 35);

  for (let i = 0; i < allocatedResources.length; i++) {
    const res = allocatedResources[i];
    const targetRequest = seedEmergencyRequests[i % seedEmergencyRequests.length];
    const targetShelter = seedShelters[i % seedShelters.length];
    const isShelterAlloc = i % 3 === 0;

    allocations.push({
      id: `alloc-${String(i + 1).padStart(3, '0')}`,
      resourceId: res.id,
      resourceName: res.name,
      organizationId: res.organizationId,
      emergencyRequestId: !isShelterAlloc ? targetRequest.id : undefined,
      shelterId: isShelterAlloc ? targetShelter.id : undefined,
      allocatedTo: isShelterAlloc ? targetShelter.name : `Request ${targetRequest.id} (${targetRequest.requesterName})`,
      allocatedBy: 'Brigadier Gen. Tariqul Islam',
      quantity: res.allocatedQuantity,
      unit: res.unit,
      status: randChoice<ResourceAllocation['status']>(['DISPATCHED', 'DELIVERED', 'PLANNED']),
      dispatchedAt: randPastTimestamp(18),
      deliveredAt: i % 2 === 0 ? randPastTimestamp(6) : undefined,
      transportMode: randChoice(['BOAT', 'TRUCK', 'ON_FOOT']),
      notes: `Dispatched under priority relief convoy for ${isShelterAlloc ? targetShelter.district : targetRequest.location.upazila}.`,
      createdAt: randPastTimestamp(24),
      updatedAt: randPastTimestamp(6),
    });
  }

  return allocations;
}

export const seedResourceAllocations = createInternalAllocations();

export function generateSeedAllocations(): ResourceAllocation[] {
  return JSON.parse(JSON.stringify(seedResourceAllocations));
}

// Link allocated resource IDs back into the corresponding emergency requests
for (const alloc of seedResourceAllocations) {
  if (alloc.emergencyRequestId) {
    const req = seedEmergencyRequests.find((r) => r.id === alloc.emergencyRequestId);
    if (req && !req.allocatedResourceIds.includes(alloc.resourceId)) {
      req.allocatedResourceIds.push(alloc.resourceId);
    }
  }
}

// ============================================================================
// 11. VOLUNTEER TASKS (40+ realistic tasks)
// ============================================================================

function createInternalTasks(): VolunteerTask[] {
  const tasks: VolunteerTask[] = [];

  const taskTemplates = [
    { title: 'Emergency Boat Evacuation of Stranded Elders', skills: ['Swift Water Rescue', 'Engine Boat Pilot'], prio: 'CRITICAL' as const },
    { title: 'Distribute 500 Dry Rations Bags at Riverbank Ghat', skills: ['Food Rations Logistics', 'Crowd Management'], prio: 'HIGH' as const },
    { title: 'Setup Mobile Water Filtration & Distribute WPT', skills: ['First Aid & CPR'], prio: 'HIGH' as const },
    { title: 'Shelter Disinfection & Bleaching Powder Spray', skills: ['Emergency Shelter Setup'], prio: 'MEDIUM' as const },
    { title: 'First Aid Triage for Flood Injuried Evacuees', skills: ['First Aid & CPR', 'Medical Nursing'], prio: 'CRITICAL' as const },
    { title: 'Inspect River Embankment Seepage Point', skills: ['Drone Reconnaissance'], prio: 'HIGH' as const },
    { title: 'Child Friendly Space Psychosocial Activities', skills: ['Child Psycho-social Support'], prio: 'LOW' as const },
    { title: 'Install Emergency Diesel Generator at Cyclone Center', skills: ['Electric Generator Maintenance'], prio: 'HIGH' as const },
  ];

  for (let i = 1; i <= 40; i++) {
    const template = taskTemplates[(i - 1) % taskTemplates.length];
    const hub = BANGLADESH_HOTSPOTS[(i - 1) % BANGLADESH_HOTSPOTS.length];
    const shelter = seedShelters[(i - 1) % seedShelters.length];
    const request = seedEmergencyRequests[(i - 1) % seedEmergencyRequests.length];
    const status = randChoice<VolunteerTask['status']>(['TODO', 'IN_PROGRESS', 'IN_PROGRESS', 'COMPLETED']);
    const assignedVolunteers = [
      seedVolunteers[(i * 2) % seedVolunteers.length].id,
      seedVolunteers[(i * 2 + 1) % seedVolunteers.length].id,
    ];

    tasks.push({
      id: `task-${String(i).padStart(3, '0')}`,
      title: `${template.title} - ${hub.district}`,
      description: `Task assigned for field response in ${hub.district}. Coordinate with local Union Parishad and Shelter Manager.`,
      shelterId: i % 2 === 0 ? shelter.id : undefined,
      emergencyRequestId: i % 2 !== 0 ? request.id : undefined,
      assignedVolunteerIds: assignedVolunteers,
      assignedTeamId: `team-${String(((i % 12) + 1)).padStart(2, '0')}`,
      priority: template.prio,
      status,
      location: generateLocation(hub),
      dueDate: new Date(BASE_TIMESTAMP + randInt(6, 48) * 3600 * 1000).toISOString(),
      requiredSkills: template.skills,
      createdBy: 'Dr. Shahana Parveen',
      completedAt: status === 'COMPLETED' ? randPastTimestamp(4) : undefined,
      createdAt: randPastTimestamp(24),
      updatedAt: randPastTimestamp(6),
    });
  }

  return tasks;
}

export const seedVolunteerTasks = createInternalTasks();

export function generateSeedTasks(): VolunteerTask[] {
  return JSON.parse(JSON.stringify(seedVolunteerTasks));
}

// ============================================================================
// 12. ACTIVITY LOGS (Realistic initial activity audit history)
// ============================================================================

function createInternalActivityLogs(): ActivityLog[] {
  return [
    {
      id: 'log-001',
      userId: 'user-admin-01',
      userName: 'Brigadier Gen. Tariqul Islam',
      userRole: 'ADMIN',
      action: 'INCIDENT_VERIFIED',
      entityType: 'INCIDENT',
      entityId: 'inc-001',
      details: 'Surma River Flash Flood Inundation escalated to CRITICAL status. Red alert declared in Sylhet Division.',
      timestamp: randPastTimestamp(40),
    },
    {
      id: 'log-002',
      userId: 'user-coord-01',
      userName: 'Dr. Shahana Parveen',
      userRole: 'COORDINATOR',
      action: 'TEAM_DEPLOYED',
      entityType: 'TEAM',
      entityId: 'team-01',
      details: 'Surma Rapid Water Rescue Alpha deployed with 3x Speedboats to Companiganj Upazila.',
      timestamp: randPastTimestamp(36),
    },
    {
      id: 'log-003',
      userId: 'user-admin-01',
      userName: 'Brigadier Gen. Tariqul Islam',
      userRole: 'ADMIN',
      action: 'RESOURCE_ALLOCATED',
      entityType: 'RESOURCE_ALLOCATION',
      entityId: 'alloc-001',
      details: 'Allocated 250 bags of Miniket Emergency Relief Rice to Companiganj Flood Shelter.',
      timestamp: randPastTimestamp(30),
    },
    {
      id: 'log-004',
      userId: 'user-shelter-01',
      userName: 'Abdul Malek Master',
      userRole: 'SHELTER_MANAGER',
      action: 'EVACUEES_ADMITTED',
      entityType: 'SHELTER',
      entityId: 'shelter-001',
      details: 'Admitted 140 flood-affected individuals from Tahirpur submerged wards. Capacity updated to 88%.',
      timestamp: randPastTimestamp(20),
    },
    {
      id: 'log-005',
      userId: 'user-org-01',
      userName: 'Kazi Mahbubur Rahman',
      userRole: 'ORGANIZATION',
      action: 'REQUEST_STATUS_UPDATED',
      entityType: 'EMERGENCY_REQUEST',
      entityId: 'req-001',
      details: 'Dispatched 5,000 Water Purification Tablets and 200 Jerrycans to fulfill request req-001.',
      timestamp: randPastTimestamp(14),
    },
    {
      id: 'log-006',
      userId: 'user-coord-01',
      userName: 'Dr. Shahana Parveen',
      userRole: 'COORDINATOR',
      action: 'TASK_ASSIGNED',
      entityType: 'TASK',
      entityId: 'task-001',
      details: 'Assigned emergency boat rescue task to Volunteer Farzana Akter Ritu and Tanvir Ahmed.',
      timestamp: randPastTimestamp(8),
    },
    {
      id: 'log-007',
      userId: 'user-admin-01',
      userName: 'Brigadier Gen. Tariqul Islam',
      userRole: 'ADMIN',
      action: 'SHELTER_OCCUPANCY_UPDATED',
      entityType: 'SHELTER',
      entityId: 'shelter-003',
      details: 'Occupancy adjusted to 1,850 people. Designated status: NEAR_CAPACITY.',
      timestamp: randPastTimestamp(4),
    },
  ];
}

export const seedActivityLogs = createInternalActivityLogs();

export function generateSeedActivityLogs(): ActivityLog[] {
  return JSON.parse(JSON.stringify(seedActivityLogs));
}

// ============================================================================
// 13. MASTER SEED DATA ACCESSOR
// ============================================================================

export interface SeedData {
  organizations: Organization[];
  incidents: Incident[];
  emergencyRequests: EmergencyRequest[];
  shelters: Shelter[];
  volunteers: Volunteer[];
  teams: Team[];
  resources: Resource[];
  resourceAllocations: ResourceAllocation[];
  volunteerTasks: VolunteerTask[];
  activityLogs: ActivityLog[];
}

export const CANONICAL_SEED_DATA: SeedData = {
  organizations: seedOrganizations,
  incidents: seedIncidents,
  emergencyRequests: seedEmergencyRequests,
  shelters: seedShelters,
  volunteers: seedVolunteers,
  teams: seedTeams,
  resources: seedResources,
  resourceAllocations: seedResourceAllocations,
  volunteerTasks: seedVolunteerTasks,
  activityLogs: seedActivityLogs,
};

export function getInitialSeedData(): SeedData {
  return JSON.parse(JSON.stringify(CANONICAL_SEED_DATA));
}
