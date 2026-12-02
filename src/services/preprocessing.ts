import type { DisasterCategory, SeverityLevel } from '@/config/disasterStyles';
import { findNearestRegion } from '@/config/regions';
import type { DisasterEvent, IncidentReport } from '@/types/aegis';

export interface ValidationResult<T> {
  ok: boolean;
  data?: T;
  errors: string[];
  warnings: string[];
  rejectedReason?: string;
}

export function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function validateCoordinates(lat: unknown, lon: unknown): {
  valid: boolean;
  lat?: number;
  lon?: number;
  withinIndia: boolean;
  error?: string;
} {
  const numLat = typeof lat === 'number' ? lat : Number(lat);
  const numLon = typeof lon === 'number' ? lon : Number(lon);

  if (!Number.isFinite(numLat) || !Number.isFinite(numLon)) {
    return { valid: false, withinIndia: false, error: 'Coordinates must be finite numbers.' };
  }
  if (numLat < -90 || numLat > 90 || numLon < -180 || numLon > 180) {
    return {
      valid: false,
      withinIndia: false,
      error: `Coordinates out of WGS84 bounds (lat: ${numLat}, lon: ${numLon}).`,
    };
  }
  if (numLat === 0 && numLon === 0) {
    return { valid: false, withinIndia: false, error: 'Null-island (0, 0) coordinates rejected.' };
  }

  const withinIndia = numLat >= 5.0 && numLat <= 38.0 && numLon >= 66.0 && numLon <= 99.0;
  return { valid: true, lat: numLat, lon: numLon, withinIndia };
}

export function isTimestampStale(isoTimestamp: string, maxAgeMinutes = 360): boolean {
  const ms = Date.parse(isoTimestamp);
  if (Number.isNaN(ms)) return true;
  return Date.now() - ms > maxAgeMinutes * 60_000;
}

export interface RawIncidentInput {
  title?: unknown;
  category?: unknown;
  severity?: unknown;
  lat?: unknown;
  lon?: unknown;
  locationName?: unknown;
  description?: unknown;
  source?: unknown;
  reporterLabel?: unknown;
  district?: unknown;
}

const VALID_CATEGORIES = new Set<DisasterCategory>([
  'earthquake',
  'landslide',
  'flood',
  'heavy_rainfall',
  'avalanche',
  'wildfire',
  'drought',
  'cyclone',
  'heatwave',
  'cloudburst',
  'lightning',
  'other',
]);

const VALID_SEVERITIES = new Set<SeverityLevel>(['CRITICAL', 'HIGH', 'MODERATE', 'LOW']);

export function validateAndNormalizeIncident(
  raw: RawIncidentInput,
  existingIncidents: IncidentReport[] = []
): ValidationResult<IncidentReport> {
  const errors: string[] = [];
  const warnings: string[] = [];

  const title = typeof raw.title === 'string' ? raw.title.trim() : '';
  if (!title || title.length < 4) {
    errors.push('Mandatory field missing or too short: title (min 4 chars).');
  }

  const category =
    typeof raw.category === 'string' && VALID_CATEGORIES.has(raw.category as DisasterCategory)
      ? (raw.category as DisasterCategory)
      : null;
  if (!category) {
    errors.push('Mandatory field invalid: category.');
  }

  const severity =
    typeof raw.severity === 'string' && VALID_SEVERITIES.has(raw.severity as SeverityLevel)
      ? (raw.severity as SeverityLevel)
      : 'MODERATE';
  if (typeof raw.severity !== 'string' || !VALID_SEVERITIES.has(raw.severity as SeverityLevel)) {
    warnings.push('Severity defaulted to MODERATE due to missing/unrecognized value.');
  }

  const coordCheck = validateCoordinates(raw.lat, raw.lon);
  if (!coordCheck.valid || coordCheck.lat === undefined || coordCheck.lon === undefined) {
    errors.push(coordCheck.error || 'Invalid coordinates.');
  } else if (!coordCheck.withinIndia) {
    errors.push(
      `Coordinates (${coordCheck.lat.toFixed(4)}, ${coordCheck.lon.toFixed(4)}) fall outside India bounding envelope (5°N–38°N, 66°E–99°E).`
    );
  }

  const source = typeof raw.source === 'string' && raw.source.trim() ? raw.source.trim() : '';
  if (!source) {
    errors.push('Mandatory field missing: source identifier.');
  }

  if (errors.length > 0 || !category || coordCheck.lat === undefined || coordCheck.lon === undefined) {
    return {
      ok: false,
      errors,
      warnings,
      rejectedReason: errors.join(' '),
    };
  }

  // Deduplication check against recent reports
  const duplicate = existingIncidents.find((inc) => {
    const dist = haversineKm(inc.lat, inc.lon, coordCheck.lat!, coordCheck.lon!);
    const ageMin = Math.abs(Date.now() - Date.parse(inc.reportedAt)) / 60_000;
    return inc.category === category && dist < 5 && ageMin < 90;
  });

  if (duplicate) {
    warnings.push(`Potential duplicate of existing incident ${duplicate.id} within 5 km / 90 min.`);
  }

  const region = findNearestRegion(coordCheck.lat, coordCheck.lon);
  const nowIso = new Date().toISOString();

  const normalized: IncidentReport = {
    id: `INC-${region.code}-${Date.now().toString().slice(-5)}`,
    title,
    category,
    severity,
    status: 'REPORTED',
    verificationStatus: duplicate ? 'CORROBORATED' : 'UNVERIFIED',
    regionId: region.id,
    regionCode: region.code,
    district: typeof raw.district === 'string' && raw.district.trim() ? raw.district.trim() : undefined,
    locationName:
      typeof raw.locationName === 'string' && raw.locationName.trim()
        ? raw.locationName.trim()
        : `${region.name} (${coordCheck.lat.toFixed(3)}°N, ${coordCheck.lon.toFixed(3)}°E)`,
    lat: Number(coordCheck.lat.toFixed(5)),
    lon: Number(coordCheck.lon.toFixed(5)),
    reportedAt: nowIso,
    reporterLabel:
      typeof raw.reporterLabel === 'string' && raw.reporterLabel.trim()
        ? raw.reporterLabel.trim()
        : 'CITIZEN_REDACTED',
    description:
      typeof raw.description === 'string' && raw.description.trim()
        ? raw.description.trim()
        : 'No narrative provided by reporter.',
    source,
    dataClass: 'DEMO',
    timeline: [
      {
        timestamp: nowIso,
        actor: 'INGESTION_VALIDATOR',
        action: duplicate
          ? `Report accepted & flagged as corroborating ${duplicate.id}.`
          : 'Report validated (coords & schema OK) and queued for authority review.',
      },
    ],
  };

  return { ok: true, data: normalized, errors: [], warnings };
}

export function normalizeUsgsFeatureToEvent(feature: {
  id: string;
  properties: {
    mag: number | null;
    place: string | null;
    time: number;
    title: string | null;
    url?: string;
  };
  geometry: {
    coordinates: [number, number, number?];
  };
}): DisasterEvent | null {
  const [lon, lat, depthKm] = feature.geometry?.coordinates || [];
  const coordCheck = validateCoordinates(lat, lon);
  if (!coordCheck.valid || coordCheck.lat === undefined || coordCheck.lon === undefined) {
    return null;
  }

  const mag = typeof feature.properties.mag === 'number' ? feature.properties.mag : null;
  let severity: SeverityLevel = 'LOW';
  if (mag !== null) {
    if (mag >= 6.0) severity = 'CRITICAL';
    else if (mag >= 5.0) severity = 'HIGH';
    else if (mag >= 4.0) severity = 'MODERATE';
  }

  const region = findNearestRegion(coordCheck.lat, coordCheck.lon);
  const eventIso = new Date(feature.properties.time || Date.now()).toISOString();

  return {
    id: `USGS-${feature.id}`,
    title: feature.properties.title || `M${mag?.toFixed(1) ?? '?'} Seismic Event`,
    category: 'earthquake',
    severity,
    status: isTimestampStale(eventIso, 720) ? 'MONITORING' : 'ACTIVE',
    regionId: coordCheck.withinIndia ? region.id : 'all-india',
    regionCode: coordCheck.withinIndia ? region.code : 'IND',
    regionName: coordCheck.withinIndia ? region.name : 'Bordering Seismic Zone',
    locationName: feature.properties.place || region.name,
    lat: Number(coordCheck.lat.toFixed(4)),
    lon: Number(coordCheck.lon.toFixed(4)),
    timestamp: eventIso,
    retrievedAt: new Date().toISOString(),
    source: 'USGS Earthquake Hazards API',
    dataClass: 'LIVE',
    magnitudeOrIntensity: mag !== null ? `M${mag.toFixed(1)} · Depth ${depthKm?.toFixed(1) ?? '?'} km` : 'Magnitude N/A',
    description: `Live seismic observation ingested from USGS FDSNWS feed. ${
      coordCheck.withinIndia ? `Nearest Indian administrative region: ${region.name} (${region.code}).` : 'Located in neighbouring regional seismic belt.'
    }`,
    uncertaintyNote: 'Observed seismic event only; USGS feed does not provide earthquake prediction.',
    validationStatus: 'VALIDATED',
  };
}
