import { getRegionById } from '@/config/regions';
import { ROUTE_STYLES, type RouteRole } from '@/config/routeStyles';
import type {
  ComputedRoute,
  ConnectorHealth,
  DisasterEvent,
  GeoPoint,
  RiskZone,
  WeatherObservation,
} from '@/types/aegis';
import { queryRagAssistant, type AssistantResponse } from './ragKnowledgeBase';
import { DEMO_DISASTER_EVENTS } from './demoData';
import { haversineKm, isTimestampStale, normalizeUsgsFeatureToEvent } from './preprocessing';

const FETCH_TIMEOUT_MS = 6500;

async function fetchWithTimeout(url: string, timeoutMs = FETCH_TIMEOUT_MS): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    return res;
  } finally {
    clearTimeout(id);
  }
}

export interface LiveFeedResult<T> {
  data: T;
  health: ConnectorHealth;
}

export async function fetchUsgsEarthquakes(
  simulateFailure = false
): Promise<LiveFeedResult<DisasterEvent[]>> {
  const started = performance.now();
  const endpoint =
    'https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&minlatitude=5&maxlatitude=38&minlongitude=66&maxlongitude=99&minmagnitude=2.5&limit=20';

  try {
    if (simulateFailure) {
      throw new Error('Simulated API timeout / failure for TC-02 verification');
    }
    const res = await fetchWithTimeout(endpoint);
    if (!res.ok) {
      throw new Error(`USGS HTTP ${res.status}`);
    }
    const json = await res.json();
    const features = Array.isArray(json?.features) ? json.features : [];
    const normalized = features
      .map(normalizeUsgsFeatureToEvent)
      .filter((e: DisasterEvent | null): e is DisasterEvent => e !== null);

    return {
      data: normalized,
      health: {
        id: 'usgs',
        name: 'USGS Earthquake Hazards API',
        endpoint: 'earthquake.usgs.gov/fdsnws/event/1/query',
        status: 'LIVE_CONNECTED',
        lastChecked: new Date().toISOString(),
        latencyMs: Math.round(performance.now() - started),
        recordCount: normalized.length,
        freshnessNote: 'Live FDSNWS GeoJSON feed (India 5°N–38°N, 66°E–99°E)',
      },
    };
  } catch (err) {
    return {
      data: [],
      health: {
        id: 'usgs',
        name: 'USGS Earthquake Hazards API',
        endpoint: 'earthquake.usgs.gov/fdsnws/event/1/query',
        status: 'OFFLINE_OR_TIMEOUT',
        lastChecked: new Date().toISOString(),
        latencyMs: Math.round(performance.now() - started),
        recordCount: 0,
        freshnessNote: 'Unavailable — live seismic data could not be retrieved',
        errorMessage: err instanceof Error ? err.message : 'Network error',
      },
    };
  }
}

function wmoWeatherLabel(code?: number): string {
  if (code === undefined || code === null) return 'Conditions Observed';
  if (code === 0) return 'Clear Sky';
  if (code <= 3) return 'Partly Cloudy / Overcast';
  if (code <= 48) return 'Fog / Mist';
  if (code <= 67) return 'Rain / Drizzle';
  if (code <= 77) return 'Snow / Sleet';
  if (code <= 82) return 'Heavy Rain Showers';
  if (code >= 95) return 'Thunderstorm Activity';
  return 'Mixed Weather';
}

export async function fetchRegionWeather(
  regionId: string,
  latOverride?: number,
  lonOverride?: number
): Promise<LiveFeedResult<WeatherObservation>> {
  const started = performance.now();
  const region = getRegionById(regionId);
  const lat = latOverride ?? region.centroid[0];
  const lon = lonOverride ?? region.centroid[1];

  // Try backend OpenWeatherMap proxy first
  try {
    const owRes = await fetchWithTimeout(
      `/api/weather/openweather?regionId=${encodeURIComponent(region.id)}&lat=${lat.toFixed(
        4
      )}&lon=${lon.toFixed(4)}`,
      5500
    );
    if (owRes.ok) {
      const owJson = (await owRes.json()) as {
        ok?: boolean;
        data?: WeatherObservation;
        health?: ConnectorHealth;
      };
      if (owJson.ok && owJson.data && owJson.health) {
        return { data: owJson.data, health: owJson.health };
      }
    }
  } catch {
    // Backend unavailable or OpenWeather failed; fall through to Open-Meteo
  }

  const endpoint = `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(
    4
  )}&longitude=${lon.toFixed(
    4
  )}&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code&timezone=Asia%2FKolkata`;

  try {
    const res = await fetchWithTimeout(endpoint);
    if (!res.ok) {
      throw new Error(`Open-Meteo HTTP ${res.status}`);
    }
    const json = await res.json();
    const cur = json?.current;
    if (!cur || typeof cur.time !== 'string') {
      throw new Error('Malformed Open-Meteo weather payload');
    }
    const observedIso = new Date(cur.time).toISOString();
    const obs: WeatherObservation = {
      regionId: region.id,
      regionCode: region.code,
      locationName: region.name,
      lat,
      lon,
      temperatureC: typeof cur.temperature_2m === 'number' ? cur.temperature_2m : null,
      precipitationMm: typeof cur.precipitation === 'number' ? cur.precipitation : null,
      windSpeedKmh: typeof cur.wind_speed_10m === 'number' ? cur.wind_speed_10m : null,
      humidityPct: typeof cur.relative_humidity_2m === 'number' ? cur.relative_humidity_2m : null,
      conditionLabel: wmoWeatherLabel(cur.weather_code),
      observedAt: observedIso,
      retrievedAt: new Date().toISOString(),
      source: 'Open-Meteo Forecast API (IST)',
      dataClass: 'LIVE',
      stale: isTimestampStale(observedIso, 180),
    };

    return {
      data: obs,
      health: {
        id: 'open-meteo',
        name: 'Open-Meteo Weather Service',
        endpoint: 'api.open-meteo.com/v1/forecast',
        status: 'LIVE_CONNECTED',
        lastChecked: new Date().toISOString(),
        latencyMs: Math.round(performance.now() - started),
        recordCount: 1,
        freshnessNote: `Observed for ${region.name} (${region.code})`,
      },
    };
  } catch (err) {
    const unavailableObs: WeatherObservation = {
      regionId: region.id,
      regionCode: region.code,
      locationName: region.name,
      lat,
      lon,
      temperatureC: null,
      precipitationMm: null,
      windSpeedKmh: null,
      humidityPct: null,
      conditionLabel: 'DATA UNAVAILABLE',
      observedAt: new Date().toISOString(),
      retrievedAt: new Date().toISOString(),
      source: 'Open-Meteo Weather Service',
      dataClass: 'LIVE',
      stale: true,
      error: err instanceof Error ? err.message : 'Weather API unreachable',
    };
    return {
      data: unavailableObs,
      health: {
        id: 'open-meteo',
        name: 'Open-Meteo Weather Service',
        endpoint: 'api.open-meteo.com/v1/forecast',
        status: 'OFFLINE_OR_TIMEOUT',
        lastChecked: new Date().toISOString(),
        latencyMs: Math.round(performance.now() - started),
        recordCount: 0,
        freshnessNote: 'Unavailable — live weather telemetry not retrieved',
        errorMessage: unavailableObs.error,
      },
    };
  }
}

export interface RouteQueryResponse {
  ok: boolean;
  routes: ComputedRoute[];
  error?: string;
  provider: 'OSRM_PUBLIC' | 'UNAVAILABLE';
}

/**
 * Computes real road-network routes via OSRM.
 * Per Section 9 & Report 2.7/4.3: NEVER invents geometry, road names, ETAs, or straight-line substitutes on failure.
 */
export async function computeRoadRoutes(params: {
  origin: GeoPoint;
  originLabel: string;
  destination: GeoPoint;
  destinationLabel: string;
  destinationFacilityId?: string;
  mode: 'CITIZEN' | 'RESCUE';
  activeEvents?: DisasterEvent[];
  riskZones?: RiskZone[];
}): Promise<RouteQueryResponse> {
  const {
    origin,
    originLabel,
    destination,
    destinationLabel,
    destinationFacilityId,
    mode,
    activeEvents = DEMO_DISASTER_EVENTS,
    riskZones = [],
  } = params;

  const url = `https://router.project-osrm.org/route/v1/driving/${origin.lon.toFixed(
    5
  )},${origin.lat.toFixed(5)};${destination.lon.toFixed(5)},${destination.lat.toFixed(
    5
  )}?overview=full&geometries=geojson&steps=true&alternatives=true`;

  try {
    const res = await fetchWithTimeout(url, 8000);
    if (!res.ok) {
      throw new Error(`Routing service returned HTTP ${res.status}`);
    }
    const json = await res.json();
    if (json?.code !== 'Ok' || !Array.isArray(json?.routes) || json.routes.length === 0) {
      throw new Error(json?.message || 'No drivable road route returned by OSRM between these coordinates.');
    }

    const routes: ComputedRoute[] = json.routes.slice(0, 2).map((r: {
      geometry: { coordinates: [number, number][] };
      distance: number;
      duration: number;
      legs?: {
        steps?: {
          name?: string;
          distance?: number;
          duration?: number;
          maneuver?: { type?: string; modifier?: string };
        }[];
      }[];
    }, index: number) => {
      const role: RouteRole =
        mode === 'CITIZEN'
          ? index === 0
            ? 'citizen_primary'
            : 'citizen_alternate'
          : index === 0
            ? 'rescue_primary'
            : 'rescue_alternate';

      const geometry: [number, number][] = (r.geometry?.coordinates || []).map(
        ([lon, lat]) => [lat, lon]
      );

      const rawSteps = r.legs?.[0]?.steps || [];
      const steps = rawSteps.map((st) => {
        const road = st.name && st.name.trim() ? st.name.trim() : 'Unnamed road / segment';
        const mType = st.maneuver?.type ? st.maneuver.type.replace(/_/g, ' ') : 'Proceed';
        const mod = st.maneuver?.modifier ? ` ${st.maneuver.modifier}` : '';
        return {
          instruction: `${mType}${mod} onto ${road}`,
          roadName: road,
          distanceMeters: Math.round(st.distance || 0),
          durationSeconds: Math.round(st.duration || 0),
        };
      });

      const mainRoads = Array.from(
        new Set(
          steps
            .map((s: { roadName: string }) => s.roadName)
            .filter((name: string) => name !== 'Unnamed road / segment')
        )
      ).slice(0, 5) as string[];

      // Assess proximity to known hazards along sampled geometry points
      const warnings: string[] = [];
      let maxHazard: 'CRITICAL' | 'HIGH' | 'MODERATE' | 'LOW' | 'NONE_DETECTED' = 'NONE_DETECTED';
      const rankMap = { CRITICAL: 4, HIGH: 3, MODERATE: 2, LOW: 1, NONE_DETECTED: 0 };

      const sampleStep = Math.max(1, Math.floor(geometry.length / 24));
      for (const evt of activeEvents) {
        let minDist = Infinity;
        for (let i = 0; i < geometry.length; i += sampleStep) {
          const d = haversineKm(geometry[i][0], geometry[i][1], evt.lat, evt.lon);
          if (d < minDist) minDist = d;
        }
        if (minDist < 12) {
          warnings.push(
            `${evt.category.toUpperCase()} (${evt.severity}) within ${minDist.toFixed(
              1
            )} km of corridor: ${evt.title} [${evt.dataClass}]`
          );
          if (rankMap[evt.severity] > rankMap[maxHazard]) {
            maxHazard = evt.severity;
          }
        }
      }

      for (const rz of riskZones) {
        if (rz.riskLevel === 'INSUFFICIENT_DATA') continue;
        for (let i = 0; i < geometry.length; i += sampleStep) {
          const d = haversineKm(geometry[i][0], geometry[i][1], rz.lat, rz.lon);
          if (d < rz.radiusKm * 0.5) {
            warnings.push(
              `Passes near ${rz.riskLevel} ${rz.hazard} risk zone (${rz.district || rz.regionName})`
            );
            break;
          }
        }
      }

      const etaDate = new Date(Date.now() + (r.duration || 0) * 1000);
      const spec = ROUTE_STYLES[role];

      return {
        id: `RTE-${mode}-${index + 1}-${Date.now().toString().slice(-4)}`,
        role,
        originLabel,
        origin,
        destinationLabel,
        destination,
        destinationFacilityId,
        geometry,
        distanceMeters: Math.round(r.distance || 0),
        durationSeconds: Math.round(r.duration || 0),
        etaIso: etaDate.toISOString(),
        mainRoads,
        steps,
        hazardExposure: {
          level: maxHazard,
          warnings: Array.from(new Set(warnings)),
        },
        verifiedClosuresAvailable: false,
        recommendationReason:
          index === 0
            ? `${spec.label}: Lowest OSRM road-network travel time (${Math.round(
                (r.duration || 0) / 60
              )} min) to ${destinationLabel}${
                warnings.length > 0 ? ' — caution: hazard proximity detected' : ''
              }.`
            : `${spec.label}: Alternate OSRM corridor (+${Math.round(
                (r.duration || 0) / 60
              )} min total) if primary corridor experiences congestion or blockage.`,
        provider: 'OSRM_PUBLIC',
        calculatedAt: new Date().toISOString(),
        dataClass: 'LIVE',
        safetyCaveat:
          'CANDIDATE ROAD ROUTE ONLY: Live road closures, landslides, and police barricades are NOT connected. Follow local authority & SDRF/NHAI ground instructions.',
      };
    });

    return {
      ok: true,
      routes,
      provider: 'OSRM_PUBLIC',
    };
  } catch (err) {
    return {
      ok: false,
      routes: [],
      provider: 'UNAVAILABLE',
      error:
        err instanceof Error
          ? `Road routing unavailable: ${err.message}. Straight-line fallback suppressed per safety policy.`
          : 'Road routing service unreachable.',
    };
  }
}

export async function fetchNasaFirmsFires(): Promise<LiveFeedResult<DisasterEvent[]>> {
  const started = performance.now();
  try {
    const res = await fetchWithTimeout('/api/firms/fires', 10_000);
    if (!res.ok) throw new Error(`Backend HTTP ${res.status}`);
    const json = (await res.json()) as {
      ok: boolean;
      data: DisasterEvent[];
      health: ConnectorHealth;
    };
    return {
      data: Array.isArray(json.data) ? json.data : [],
      health: json.health,
    };
  } catch (err) {
    return {
      data: [],
      health: {
        id: 'nasa-firms',
        name: 'NASA FIRMS Active Fire API',
        endpoint: '/api/firms/fires',
        status: 'OFFLINE_OR_TIMEOUT',
        lastChecked: new Date().toISOString(),
        latencyMs: Math.round(performance.now() - started),
        recordCount: 0,
        freshnessNote: 'Backend /api/firms/fires unreachable',
        errorMessage: err instanceof Error ? err.message : 'Network error',
      },
    };
  }
}

export async function fetchCopernicusStatus(): Promise<ConnectorHealth> {
  const started = performance.now();
  try {
    const res = await fetchWithTimeout('/api/copernicus/status', 8000);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = (await res.json()) as { health: ConnectorHealth };
    return json.health;
  } catch (err) {
    return {
      id: 'copernicus',
      name: 'Copernicus Data Space (OAuth2 + Process API)',
      endpoint: '/api/copernicus/status',
      status: 'OFFLINE_OR_TIMEOUT',
      lastChecked: new Date().toISOString(),
      latencyMs: Math.round(performance.now() - started),
      recordCount: 0,
      freshnessNote: 'Copernicus backend status unreachable',
      errorMessage: err instanceof Error ? err.message : 'Network error',
    };
  }
}

export async function fetchCopernicusImagery(params: {
  lat: number;
  lon: number;
  mode: 'TRUE_COLOR' | 'NDWI_FLOOD';
}): Promise<{
  ok: boolean;
  imageDataUrl?: string;
  bbox?: number[];
  source?: string;
  timeRange?: { from: string; to: string };
  error?: string;
}> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20_000);
  try {
    const res = await fetch('/api/copernicus/imagery', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
      signal: controller.signal,
    });
    const json = await res.json();
    return json;
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Copernicus request failed',
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function queryAssistantApi(params: {
  query: string;
  regionLabel: string;
  context: string;
}): Promise<{
  response: AssistantResponse;
  engine: string;
  geminiError?: string;
}> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 11_000);
    const res = await fetch('/api/assistant/query', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = (await res.json()) as {
      ok: boolean;
      response: AssistantResponse;
      engine?: string;
      geminiError?: string;
    };
    if (json.ok && json.response) {
      return {
        response: json.response,
        engine: json.engine || 'BACKEND_RAG',
        geminiError: json.geminiError,
      };
    }
    throw new Error('Malformed assistant response');
  } catch (err) {
    return {
      response: queryRagAssistant(params.query, params.regionLabel, params.context),
      engine: 'LOCAL_RAG_FALLBACK',
      geminiError: err instanceof Error ? err.message : undefined,
    };
  }
}
