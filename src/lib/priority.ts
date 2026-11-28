/**
 * ReliefGrid - Priority Score Calculation & Sorting Engine
 * Calculates multi-factor priority scores for Incidents and Emergency Requests
 * based on Severity, Urgency, Affected People Count, and Time Elapsed.
 */

import {
  EmergencyRequest,
  Incident,
  SeverityLevel,
  UrgencyLevel,
} from './types';

// ============================================================================
// CONFIGURATION & WEIGHTS
// ============================================================================

export interface PriorityWeights {
  severity: number;    // default: 0.30 (30%)
  urgency: number;     // default: 0.30 (30%)
  affectedPeople: number; // default: 0.25 (25%)
  timeElapsed: number; // default: 0.15 (15%)
}

export const DEFAULT_PRIORITY_WEIGHTS: PriorityWeights = {
  severity: 0.30,
  urgency: 0.30,
  affectedPeople: 0.25,
  timeElapsed: 0.15,
};

// Stable simulation reference timestamp for deterministic and static build evaluation
export const DEFAULT_REFERENCE_TIME = new Date('2026-11-22T12:00:00.000Z');

export interface PriorityBreakdown {
  rawScore: number;
  normalizedScore: number; // 0 - 100
  level: SeverityLevel;
  components: {
    severityScore: number;       // 0 - 100
    urgencyScore: number;        // 0 - 100
    affectedPeopleScore: number; // 0 - 100
    timeElapsedScore: number;    // 0 - 100
  };
  weightedContributions: {
    severity: number;
    urgency: number;
    affectedPeople: number;
    timeElapsed: number;
  };
  hoursElapsed: number;
}

// ============================================================================
// BASE SCORING HELPERS
// ============================================================================

export const SEVERITY_BASE_SCORES: Record<SeverityLevel, number> = {
  CRITICAL: 100,
  HIGH: 75,
  MEDIUM: 50,
  LOW: 25,
};

export const URGENCY_BASE_SCORES: Record<UrgencyLevel, number> = {
  CRITICAL: 100,
  HIGH: 75,
  MEDIUM: 50,
  LOW: 25,
};

/**
 * Maps affected population to a normalized 0-100 score using logarithmic scaling.
 * 1 person -> 15 pts, 10 people -> 45 pts, 100 people -> 75 pts, 1000+ people -> 100 pts.
 */
export function calculateAffectedPeopleScore(count: number): number {
  if (count <= 0) return 10;
  const logScore = Math.log10(Math.max(1, count)) * 30 + 15;
  return Math.min(100, Math.max(10, Math.round(logScore)));
}

/**
 * Calculates time elapsed score (0-100).
 * For unresolved crisis requests, risk escalates non-linearly with unassisted delay:
 * 0 hrs: 10 pts, 6 hrs: 40 pts, 12 hrs: 70 pts, 24+ hrs: 95-100 pts.
 * For resolved/cancelled items, time escalation is zeroed.
 */
export function calculateTimeElapsedScore(
  createdAtStr: string,
  referenceTime: Date = DEFAULT_REFERENCE_TIME,
  isClosed: boolean = false
): { score: number; hoursElapsed: number } {
  if (isClosed) {
    return { score: 10, hoursElapsed: 0 };
  }

  const createdDate = new Date(createdAtStr);
  const diffMs = Math.max(0, referenceTime.getTime() - createdDate.getTime());
  const hoursElapsed = Math.round((diffMs / (1000 * 60 * 60)) * 10) / 10;

  // Max escalation cap at 36 hours
  const escalationRatio = Math.min(hoursElapsed, 36) / 36;
  const score = Math.min(100, Math.round(10 + escalationRatio * 90));

  return { score, hoursElapsed };
}

// ============================================================================
// CORE PRIORITY CALCULATION
// ============================================================================

export interface CalculatePriorityParams {
  severity: SeverityLevel;
  urgency: UrgencyLevel;
  affectedPeopleCount: number;
  createdAt: string;
  isClosed?: boolean;
  referenceTime?: Date;
  weights?: Partial<PriorityWeights>;
}

/**
 * Computes a comprehensive priority breakdown and score (0-100)
 */
export function calculatePriorityBreakdown({
  severity,
  urgency,
  affectedPeopleCount,
  createdAt,
  isClosed = false,
  referenceTime = DEFAULT_REFERENCE_TIME,
  weights: customWeights,
}: CalculatePriorityParams): PriorityBreakdown {
  const weights: PriorityWeights = {
    ...DEFAULT_PRIORITY_WEIGHTS,
    ...customWeights,
  };

  const severityScore = SEVERITY_BASE_SCORES[severity] ?? 50;
  const urgencyScore = URGENCY_BASE_SCORES[urgency] ?? 50;
  const affectedPeopleScore = calculateAffectedPeopleScore(affectedPeopleCount);
  const { score: timeElapsedScore, hoursElapsed } = calculateTimeElapsedScore(
    createdAt,
    referenceTime,
    isClosed
  );

  const weightedSeverity = severityScore * weights.severity;
  const weightedUrgency = urgencyScore * weights.urgency;
  const weightedPeople = affectedPeopleScore * weights.affectedPeople;
  const weightedTime = timeElapsedScore * weights.timeElapsed;

  const rawScore = weightedSeverity + weightedUrgency + weightedPeople + weightedTime;
  const normalizedScore = Math.min(100, Math.max(0, Math.round(rawScore)));

  const level = getPriorityLevel(normalizedScore);

  return {
    rawScore,
    normalizedScore,
    level,
    components: {
      severityScore,
      urgencyScore,
      affectedPeopleScore,
      timeElapsedScore,
    },
    weightedContributions: {
      severity: Math.round(weightedSeverity * 10) / 10,
      urgency: Math.round(weightedUrgency * 10) / 10,
      affectedPeople: Math.round(weightedPeople * 10) / 10,
      timeElapsed: Math.round(weightedTime * 10) / 10,
    },
    hoursElapsed,
  };
}

/**
 * Returns single numeric priority score (0-100)
 */
export function calculatePriorityScore(params: CalculatePriorityParams): number {
  return calculatePriorityBreakdown(params).normalizedScore;
}

/**
 * Calculate priority score for an EmergencyRequest
 */
export function calculateEmergencyRequestPriority(
  request: EmergencyRequest,
  referenceTime: Date = DEFAULT_REFERENCE_TIME
): number {
  const isClosed = request.status === 'FULFILLED' || request.status === 'CANCELLED';
  return calculatePriorityScore({
    severity: request.severity,
    urgency: request.urgency,
    affectedPeopleCount: request.affectedPeopleCount,
    createdAt: request.requestedAt || request.createdAt,
    isClosed,
    referenceTime,
  });
}

/**
 * Calculate priority score for an Incident
 */
export function calculateIncidentPriority(
  incident: Incident,
  referenceTime: Date = DEFAULT_REFERENCE_TIME
): number {
  // Map incident severity to urgency level if urgency is not explicitly on incident
  const urgencyMapping: Record<SeverityLevel, UrgencyLevel> = {
    CRITICAL: 'CRITICAL',
    HIGH: 'HIGH',
    MEDIUM: 'MEDIUM',
    LOW: 'LOW',
  };

  const isClosed = incident.status === 'RESOLVED' || incident.status === 'CONTAINED';
  return calculatePriorityScore({
    severity: incident.severity,
    urgency: urgencyMapping[incident.severity],
    affectedPeopleCount: incident.affectedPeopleCount,
    createdAt: incident.reportedAt || incident.createdAt,
    isClosed,
    referenceTime,
  });
}

// ============================================================================
// LEVEL AND STYLING HELPERS
// ============================================================================

export function getPriorityLevel(score: number): SeverityLevel {
  if (score >= 80) return 'CRITICAL';
  if (score >= 60) return 'HIGH';
  if (score >= 40) return 'MEDIUM';
  return 'LOW';
}

export function getPriorityBadgeColor(scoreOrLevel: number | SeverityLevel): {
  bg: string;
  text: string;
  border: string;
  label: SeverityLevel;
} {
  const level: SeverityLevel =
    typeof scoreOrLevel === 'number'
      ? getPriorityLevel(scoreOrLevel)
      : scoreOrLevel;

  switch (level) {
    case 'CRITICAL':
      return {
        bg: 'bg-red-500/15',
        text: 'text-red-700 dark:text-red-400',
        border: 'border-red-500/30',
        label: 'CRITICAL',
      };
    case 'HIGH':
      return {
        bg: 'bg-orange-500/15',
        text: 'text-orange-700 dark:text-orange-400',
        border: 'border-orange-500/30',
        label: 'HIGH',
      };
    case 'MEDIUM':
      return {
        bg: 'bg-amber-500/15',
        text: 'text-amber-700 dark:text-amber-400',
        border: 'border-amber-500/30',
        label: 'MEDIUM',
      };
    case 'LOW':
    default:
      return {
        bg: 'bg-emerald-500/15',
        text: 'text-emerald-700 dark:text-emerald-400',
        border: 'border-emerald-500/30',
        label: 'LOW',
      };
  }
}

// ============================================================================
// SORTING UTILITIES
// ============================================================================

/**
 * Sorts an array of EmergencyRequests by priority score
 */
export function sortEmergencyRequestsByPriority(
  requests: EmergencyRequest[],
  direction: 'asc' | 'desc' = 'desc',
  referenceTime: Date = DEFAULT_REFERENCE_TIME
): EmergencyRequest[] {
  return [...requests].sort((a, b) => {
    const scoreA =
      typeof a.priorityScore === 'number' && a.priorityScore > 0
        ? a.priorityScore
        : calculateEmergencyRequestPriority(a, referenceTime);
    const scoreB =
      typeof b.priorityScore === 'number' && b.priorityScore > 0
        ? b.priorityScore
        : calculateEmergencyRequestPriority(b, referenceTime);

    if (scoreA !== scoreB) {
      return direction === 'desc' ? scoreB - scoreA : scoreA - scoreB;
    }

    // Tie-breaker: earlier requestedAt comes first
    const timeA = new Date(a.requestedAt || a.createdAt).getTime();
    const timeB = new Date(b.requestedAt || b.createdAt).getTime();
    if (timeA !== timeB) {
      return direction === 'desc' ? timeA - timeB : timeB - timeA;
    }
    return a.id.localeCompare(b.id);
  });
}

/**
 * Sorts an array of Incidents by priority score
 */
export function sortIncidentsByPriority(
  incidents: Incident[],
  direction: 'asc' | 'desc' = 'desc',
  referenceTime: Date = DEFAULT_REFERENCE_TIME
): Incident[] {
  return [...incidents].sort((a, b) => {
    const scoreA =
      typeof a.priorityScore === 'number' && a.priorityScore > 0
        ? a.priorityScore
        : calculateIncidentPriority(a, referenceTime);
    const scoreB =
      typeof b.priorityScore === 'number' && b.priorityScore > 0
        ? b.priorityScore
        : calculateIncidentPriority(b, referenceTime);

    if (scoreA !== scoreB) {
      return direction === 'desc' ? scoreB - scoreA : scoreA - scoreB;
    }

    // Tie-breaker: earlier reportedAt comes first
    const timeA = new Date(a.reportedAt || a.createdAt).getTime();
    const timeB = new Date(b.reportedAt || b.createdAt).getTime();
    if (timeA !== timeB) {
      return direction === 'desc' ? timeA - timeB : timeB - timeA;
    }
    return a.id.localeCompare(b.id);
  });
}
