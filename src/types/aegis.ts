import type { DataClassification, DisasterCategory, SeverityLevel } from '@/config/disasterStyles';
import type { RouteRole } from '@/config/routeStyles';

export type UserRole = 'AUTHORITY_COORDINATOR' | 'CITIZEN';

export type IncidentStatus =
  | 'REPORTED'
  | 'UNDER_REVIEW'
  | 'VERIFIED'
  | 'ASSIGNED'
  | 'RESOLVED';

export type AgentStatus = 'IDLE' | 'RUNNING' | 'COMPLETED' | 'DEGRADED' | 'ERROR';

export interface GeoPoint {
  lat: number;
  lon: number;
}

export interface DisasterEvent {
  id: string;
  title: string;
  category: DisasterCategory;
  severity: SeverityLevel;
  status: 'ACTIVE' | 'MONITORING' | 'CONTAINED' | 'ARCHIVED';
  regionId: string;
  regionCode: string;
  regionName: string;
  district?: string;
  locationName: string;
  lat: number;
  lon: number;
  timestamp: string;
  retrievedAt: string;
  source: string;
  dataClass: DataClassification;
  magnitudeOrIntensity?: string;
  description: string;
  affectedPopulationEst?: number;
  uncertaintyNote?: string;
  validationStatus: 'VALIDATED' | 'FLAGGED_UNCERTAIN' | 'DUPLICATE';
  relatedAlertIds?: string[];
  relatedIncidentIds?: string[];
}

export interface WeatherObservation {
  regionId: string;
  regionCode: string;
  locationName: string;
  lat: number;
  lon: number;
  temperatureC: number | null;
  precipitationMm: number | null;
  windSpeedKmh: number | null;
  humidityPct: number | null;
  conditionLabel: string;
  observedAt: string;
  retrievedAt: string;
  source: string;
  dataClass: DataClassification;
  stale: boolean;
  error?: string;
}

export interface RiskZone {
  id: string;
  regionId: string;
  regionCode: string;
  regionName: string;
  district?: string;
  hazard: DisasterCategory;
  riskLevel: SeverityLevel | 'INSUFFICIENT_DATA';
  riskScore: number | null; // 0-100, null when insufficient data
  modelConfidence: number | null; // null if not returned by a validated model
  factors: {
    name: string;
    value: string;
    available: boolean;
  }[];
  limitations: string;
  lastUpdated: string;
  source: string;
  dataClass: DataClassification;
  lat: number;
  lon: number;
  radiusKm: number;
}

export interface Facility {
  id: string;
  name: string;
  type: 'SHELTER' | 'HOSPITAL' | 'RELIEF_CAMP';
  regionId: string;
  regionCode: string;
  district?: string;
  lat: number;
  lon: number;
  capacity?: number | null;
  accessibilityNote?: string;
  contact?: string;
  source: string;
  lastVerified: string;
  dataClass: DataClassification;
}

export interface IncidentReport {
  id: string;
  title: string;
  category: DisasterCategory;
  severity: SeverityLevel;
  status: IncidentStatus;
  verificationStatus: 'UNVERIFIED' | 'CORROBORATED' | 'VERIFIED' | 'REJECTED';
  regionId: string;
  regionCode: string;
  district?: string;
  locationName: string;
  lat: number;
  lon: number;
  reportedAt: string;
  reporterLabel: string; // redacted for privacy unless authorised
  assignedTeamId?: string;
  description: string;
  imagePreviewUrl?: string;
  source: string;
  dataClass: DataClassification;
  timeline: {
    timestamp: string;
    actor: string;
    action: string;
  }[];
}

export interface SosRequest {
  id: string;
  callerLabel: string;
  category: DisasterCategory;
  severity: SeverityLevel;
  status: 'NEW' | 'TRIAGED' | 'ASSIGNED' | 'TEAM_ASSIGNED' | 'IN_PROGRESS' | 'RESOLVED';
  verificationStatus: 'PENDING_CHECK' | 'VERIFIED' | 'DUPLICATE';
  regionId: string;
  regionCode: string;
  district?: string;
  locationName: string;
  lat: number;
  lon: number;
  gpsAccuracyMeters?: number;
  peopleCount?: number;
  description: string;
  reportedAt: string;
  assignedTeamId?: string;
  dataClass: DataClassification;
  deliveryNotice: string;
  timeline: {
    timestamp: string;
    note: string;
  }[];
}

export interface RescueTeam {
  id: string;
  callsign: string;
  agency: 'NDRF' | 'SDRF' | 'FIRE_EMERGENCY' | 'MEDICAL_CORPS' | 'CIVIL_DEFENCE';
  specialization: string;
  regionId: string;
  regionCode: string;
  baseLocation: string;
  lastKnownPosition: {
    lat: number;
    lon: number;
    timestamp: string | null;
    trackingAvailable: boolean;
  };
  availability: 'AVAILABLE' | 'DEPLOYED' | 'STANDBY' | 'MAINTENANCE';
  currentAssignmentId?: string;
  equipment: string[];
  estimatedResponseMinutes: number | null;
  dataClass: DataClassification;
}

export interface ResourceItem {
  id: string;
  category:
    | 'medical_supplies'
    | 'food'
    | 'water'
    | 'rescue_equipment'
    | 'vehicles'
    | 'shelters'
    | 'communication_equipment';
  label: string;
  unit: string;
  regionId: string;
  regionCode: string;
  locationName: string;
  lat: number;
  lon: number;
  available: number;
  allocated: number;
  required: number;
  lastUpdated: string;
  source: string;
  dataClass: DataClassification;
}

export interface RouteStep {
  instruction: string;
  roadName: string;
  distanceMeters: number;
  durationSeconds: number;
}

export interface ComputedRoute {
  id: string;
  role: RouteRole;
  originLabel: string;
  origin: GeoPoint;
  destinationLabel: string;
  destination: GeoPoint;
  destinationFacilityId?: string;
  geometry: [number, number][]; // [lat, lon]
  distanceMeters: number;
  durationSeconds: number;
  etaIso: string;
  mainRoads: string[];
  steps: RouteStep[];
  hazardExposure: {
    level: SeverityLevel | 'NONE_DETECTED';
    warnings: string[];
  };
  verifiedClosuresAvailable: boolean;
  recommendationReason: string;
  provider: 'OSRM_PUBLIC' | 'UNAVAILABLE';
  calculatedAt: string;
  dataClass: DataClassification;
  safetyCaveat: string;
}

export interface AgentNodeInfo {
  id:
    | 'monitoring'
    | 'prediction'
    | 'risk_assessment'
    | 'alert_generation'
    | 'incident_verification'
    | 'route_planning'
    | 'resource_allocation'
    | 'communication'
    | 'damage_assessment'
    | 'report_generation'
    | 'emergency_assistant';
  name: string;
  purpose: string;
  status: AgentStatus;
  lastExecution: string;
  durationMs: number | null;
  recentTask: string;
  inputSummary?: string;
  outputSummary?: string;
  lastError?: string;
  upstreamIds: string[];
  downstreamIds: string[];
  executionHistory: {
    runId: string;
    timestamp: string;
    status: 'SUCCESS' | 'HANDLED_FAILURE';
    durationMs: number;
    summary: string;
    errorDetail?: string;
  }[];
}

export interface DamageDetectionBox {
  id: string;
  label: string;
  damageCategory: 'STRUCTURAL_COLLAPSE' | 'FLOOD_INUNDATION' | 'ROAD_BLOCKAGE' | 'ROOF_DAMAGE';
  confidence: number; // returned by detection module
  bbox: [number, number, number, number]; // normalized 0..100 [x, y, w, h]
}

export interface DamageAssessmentRecord {
  id: string;
  title: string;
  regionId: string;
  regionCode: string;
  locationName: string;
  lat: number;
  lon: number;
  capturedAt: string;
  imageSource: string;
  imageUrl: string;
  aiStatus: 'COMPLETED' | 'PENDING';
  verificationStatus: 'AI_ASSISTED_UNVERIFIED' | 'VERIFIED_FIELD_ASSESSMENT';
  modelDescriptor: string;
  detections: DamageDetectionBox[];
  summaryNote: string;
  dataClass: DataClassification;
}

export interface SituationReport {
  id: string;
  title: string;
  disasterType: DisasterCategory | 'MULTI_HAZARD';
  regionId: string;
  regionCode: string;
  regionName: string;
  generatedAt: string;
  status: 'DRAFT_AI_ASSISTED' | 'HUMAN_REVIEWED' | 'ISSUED';
  classificationLine: string;
  summary: string;
  affectedLocations: string[];
  riskSummary: string;
  incidentSummary: string;
  rescueStatus: string;
  resourceStatus: string;
  unresolvedGaps: string[];
  recommendations: string[];
  dataSources: { name: string; retrievedAt: string; status: string }[];
  dataClass: DataClassification;
}

export interface ConnectorHealth {
  id: string;
  name: string;
  endpoint: string;
  status: 'LIVE_CONNECTED' | 'DEGRADED' | 'OFFLINE_OR_TIMEOUT' | 'NOT_CONFIGURED';
  lastChecked: string;
  latencyMs: number | null;
  recordCount: number;
  freshnessNote: string;
  errorMessage?: string;
}

export interface FunctionalTestResult {
  id: string; // TC-01 .. TC-12
  scenario: string;
  expectedBehaviour: string;
  status: 'PASS' | 'FAIL' | 'NOT_RUN';
  observedResult: string;
  durationMs: number;
  executedAt: string;
}

export interface AlertItem {
  id: string;
  title: string;
  category: DisasterCategory;
  severity: SeverityLevel;
  regionId: string;
  regionCode: string;
  locationName: string;
  issuedAt: string;
  source: string;
  referenceUrl?: string;
  instructions: string;
  eventId?: string;
  dataClass: DataClassification;
}
