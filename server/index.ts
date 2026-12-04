import fs from 'node:fs';
import path from 'node:path';
import cors from 'cors';
import express from 'express';
import { findNearestRegion, getRegionById } from '../src/config/regions';
import { DEMO_INCIDENTS, DEMO_SOS_REQUESTS } from '../src/services/demoData';
import {
  isTimestampStale,
  validateAndNormalizeIncident,
  validateCoordinates,
} from '../src/services/preprocessing';
import { queryRagAssistant } from '../src/services/ragKnowledgeBase';
import type {
  ConnectorHealth,
  DisasterEvent,
  WeatherObservation,
} from '../src/types/aegis';
import {
  AuthService,
  createAuthMiddleware,
  createAuthRouter,
  type AuthRequest,
} from './auth';

// Load .env from project root without extra dependencies
function loadEnvFile() {
  const envPath = path.resolve(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) return;
  const raw = fs.readFileSync(envPath, 'utf-8');
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '');
    if (key && !(key in process.env)) {
      process.env[key] = val;
    }
  }
}

loadEnvFile();

const app = express();
const PORT = Number(process.env.PORT || 3001);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || /^http:\/\/localhost(:\d+)?$/.test(origin) || /^http:\/\/127\.0\.0\.1(:\d+)?$/.test(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error('Origin not permitted by CORS policy'));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));

const authService = new AuthService({
  storeFilePath: path.resolve(process.cwd(), 'server', 'authStore.json'),
});
const { requireAuth, requireRole } = createAuthMiddleware(authService);
app.use('/api/auth', createAuthRouter(authService));

const incidentStore = [...DEMO_INCIDENTS];
const sosStore = [...DEMO_SOS_REQUESTS];

// Cached Copernicus OAuth2 Bearer Token
let copernicusTokenCache: { token: string; expiresAtMs: number } | null = null;

async function fetchWithTimeout(url: string, init?: RequestInit, timeoutMs = 9000): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function getCopernicusAccessToken(): Promise<string> {
  const clientId = process.env.COPERNICUS_CLIENT_ID;
  const clientSecret = process.env.COPERNICUS_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    throw new Error('COPERNICUS_CLIENT_ID or COPERNICUS_CLIENT_SECRET missing in .env');
  }
  if (copernicusTokenCache && Date.now() < copernicusTokenCache.expiresAtMs - 30_000) {
    return copernicusTokenCache.token;
  }

  const body = new URLSearchParams({
    grant_type: 'client_credentials',
    client_id: clientId,
    client_secret: clientSecret,
  });

  const res = await fetchWithTimeout(
    'https://identity.dataspace.copernicus.eu/auth/realms/CDSE/protocol/openid-connect/token',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    },
    10_000
  );

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Copernicus OAuth HTTP ${res.status}: ${errText.slice(0, 160)}`);
  }

  const json = (await res.json()) as { access_token?: string; expires_in?: number };
  if (!json.access_token) {
    throw new Error('Copernicus OAuth response missing access_token');
  }

  copernicusTokenCache = {
    token: json.access_token,
    expiresAtMs: Date.now() + (json.expires_in ?? 600) * 1000,
  };
  return json.access_token;
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'AegisAI Coordination & Ingestion API',
    mode: 'LIVE_CONNECTORS_ENABLED',
    timestamp: new Date().toISOString(),
    keysConfigured: {
      nasaFirms: Boolean(process.env.FIRMS_MAP_KEY),
      copernicus: Boolean(process.env.COPERNICUS_CLIENT_ID && process.env.COPERNICUS_CLIENT_SECRET),
      openWeather: Boolean(process.env.OPENWEATHER_API_KEY),
      gemini: Boolean(process.env.GEMINI_API_KEY),
    },
  });
});

app.get('/api/connectors/status', (_req, res) => {
  res.json({
    nasaFirmsConfigured: Boolean(process.env.FIRMS_MAP_KEY),
    copernicusConfigured: Boolean(
      process.env.COPERNICUS_CLIENT_ID && process.env.COPERNICUS_CLIENT_SECRET
    ),
    openWeatherConfigured: Boolean(process.env.OPENWEATHER_API_KEY),
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
  });
});

// 1. NASA FIRMS Active Fire API (India bounding envelope 68E..98E, 6N..37N)
app.get('/api/firms/fires', async (_req, res) => {
  const started = performance.now();
  const mapKey = process.env.FIRMS_MAP_KEY;
  if (!mapKey) {
    const health: ConnectorHealth = {
      id: 'nasa-firms',
      name: 'NASA FIRMS Active Fire API',
      endpoint: 'firms.modaps.eosdis.nasa.gov/api/area/csv',
      status: 'NOT_CONFIGURED',
      lastChecked: new Date().toISOString(),
      latencyMs: null,
      recordCount: 0,
      freshnessNote: 'FIRMS_MAP_KEY missing in .env',
    };
    res.json({ ok: false, data: [], health });
    return;
  }

  const endpoint = `https://firms.modaps.eosdis.nasa.gov/api/area/csv/${mapKey}/VIIRS_SNPP_NRT/68,6,98,37/1`;
  try {
    const response = await fetchWithTimeout(endpoint, undefined, 10_000);
    if (!response.ok) {
      throw new Error(`NASA FIRMS HTTP ${response.status}`);
    }
    const csv = await response.text();
    const lines = csv.trim().split(/\r?\n/);
    if (lines.length < 2) {
      // Valid empty response or error banner
      if (lines[0]?.toLowerCase().includes('invalid')) {
        throw new Error(lines[0]);
      }
      const health: ConnectorHealth = {
        id: 'nasa-firms',
        name: 'NASA FIRMS Active Fire API',
        endpoint: 'firms.modaps.eosdis.nasa.gov/api/area/csv (VIIRS_SNPP_NRT)',
        status: 'LIVE_CONNECTED',
        lastChecked: new Date().toISOString(),
        latencyMs: Math.round(performance.now() - started),
        recordCount: 0,
        freshnessNote: 'Live VIIRS_SNPP_NRT India query returned 0 hotspots in past 24h',
      };
      res.json({ ok: true, data: [], health });
      return;
    }

    const headers = lines[0].split(',').map((h) => h.trim());
    const idx = (name: string) => headers.indexOf(name);
    const latI = idx('latitude');
    const lonI = idx('longitude');
    const dateI = idx('acq_date');
    const timeI = idx('acq_time');
    const frpI = idx('frp');
    const confI = idx('confidence');
    const brightI = idx('bright_ti4');

    const events: DisasterEvent[] = [];
    // Sample up to 35 highest-FRP thermal detections to keep map crisp
    const parsedRows = lines
      .slice(1)
      .map((line) => line.split(','))
      .filter((cols) => cols.length >= 6)
      .sort((a, b) => Number(b[frpI] || 0) - Number(a[frpI] || 0))
      .slice(0, 35);

    for (let i = 0; i < parsedRows.length; i++) {
      const cols = parsedRows[i];
      const lat = Number(cols[latI]);
      const lon = Number(cols[lonI]);
      const check = validateCoordinates(lat, lon);
      if (!check.valid || !check.withinIndia) continue;

      const frp = Number(cols[frpI] || 0);
      const bright = Number(cols[brightI] || 0);
      const conf = (cols[confI] || 'nominal').trim();
      const acqDate = (cols[dateI] || '').trim();
      const rawTime = (cols[timeI] || '0000').trim().padStart(4, '0');
      const isoTime =
        acqDate && rawTime.length === 4
          ? `${acqDate}T${rawTime.slice(0, 2)}:${rawTime.slice(2, 4)}:00Z`
          : new Date().toISOString();

      const region = findNearestRegion(lat, lon);
      const severity =
        frp >= 45 || conf === 'h'
          ? 'HIGH'
          : frp >= 15
            ? 'MODERATE'
            : 'LOW';

      events.push({
        id: `FIRMS-${region.code}-${acqDate.replace(/-/g, '')}-${i + 1}`,
        title: `Thermal Fire Detection (${region.code})`,
        category: 'wildfire',
        severity,
        status: isTimestampStale(isoTime, 1440) ? 'MONITORING' : 'ACTIVE',
        regionId: region.id,
        regionCode: region.code,
        regionName: region.name,
        locationName: `${region.name} (${lat.toFixed(3)}°N, ${lon.toFixed(3)}°E)`,
        lat: Number(lat.toFixed(4)),
        lon: Number(lon.toFixed(4)),
        timestamp: isoTime,
        retrievedAt: new Date().toISOString(),
        source: 'NASA FIRMS VIIRS_SNPP_NRT',
        dataClass: 'LIVE',
        magnitudeOrIntensity: `FRP ${frp.toFixed(1)} MW · Bright ${bright.toFixed(0)}K`,
        description: `Satellite thermal anomaly detected by Suomi-NPP VIIRS (confidence: ${conf}). Note: Thermal hotspots may represent wildfire or agricultural residue burning.`,
        uncertaintyNote: 'Satellite thermal detection requires local forest/ground verification.',
        validationStatus: conf === 'l' ? 'FLAGGED_UNCERTAIN' : 'VALIDATED',
      });
    }

    const health: ConnectorHealth = {
      id: 'nasa-firms',
      name: 'NASA FIRMS Active Fire API',
      endpoint: 'firms.modaps.eosdis.nasa.gov/api/area/csv (VIIRS_SNPP_NRT)',
      status: 'LIVE_CONNECTED',
      lastChecked: new Date().toISOString(),
      latencyMs: Math.round(performance.now() - started),
      recordCount: events.length,
      freshnessNote: `Live VIIRS_SNPP_NRT India 24h feed (${lines.length - 1} raw detections, top ${events.length} mapped)`,
    };

    res.json({ ok: true, data: events, health });
  } catch (err) {
    const health: ConnectorHealth = {
      id: 'nasa-firms',
      name: 'NASA FIRMS Active Fire API',
      endpoint: 'firms.modaps.eosdis.nasa.gov/api/area/csv',
      status: 'OFFLINE_OR_TIMEOUT',
      lastChecked: new Date().toISOString(),
      latencyMs: Math.round(performance.now() - started),
      recordCount: 0,
      freshnessNote: 'NASA FIRMS request failed — demo wildfire markers remain isolated',
      errorMessage: err instanceof Error ? err.message : 'FIRMS fetch error',
    };
    res.json({ ok: false, data: [], health });
  }
});

// 2. OpenWeatherMap Current Weather API
app.get('/api/weather/openweather', async (req, res) => {
  const started = performance.now();
  const apiKey = process.env.OPENWEATHER_API_KEY;
  const regionId = typeof req.query.regionId === 'string' ? req.query.regionId : 'all-india';
  const region = getRegionById(regionId);
  const lat = Number(req.query.lat) || region.centroid[0];
  const lon = Number(req.query.lon) || region.centroid[1];

  if (!apiKey) {
    res.status(503).json({
      ok: false,
      error: 'OPENWEATHER_API_KEY missing in .env',
    });
    return;
  }

  const endpoint = `https://api.openweathermap.org/data/2.5/weather?lat=${lat.toFixed(
    4
  )}&lon=${lon.toFixed(4)}&appid=${apiKey}&units=metric`;

  try {
    const response = await fetchWithTimeout(endpoint, undefined, 7000);
    if (!response.ok) {
      const txt = await response.text().catch(() => '');
      throw new Error(`OpenWeather HTTP ${response.status}: ${txt.slice(0, 120)}`);
    }
    const json = (await response.json()) as {
      dt?: number;
      name?: string;
      main?: { temp?: number; humidity?: number };
      wind?: { speed?: number };
      rain?: { '1h'?: number };
      weather?: { description?: string }[];
    };

    const observedIso = json.dt ? new Date(json.dt * 1000).toISOString() : new Date().toISOString();
    const obs: WeatherObservation = {
      regionId: region.id,
      regionCode: region.code,
      locationName: json.name ? `${json.name} (${region.code})` : region.name,
      lat,
      lon,
      temperatureC: typeof json.main?.temp === 'number' ? json.main.temp : null,
      precipitationMm: typeof json.rain?.['1h'] === 'number' ? json.rain['1h'] : 0,
      windSpeedKmh:
        typeof json.wind?.speed === 'number' ? Number((json.wind.speed * 3.6).toFixed(1)) : null,
      humidityPct: typeof json.main?.humidity === 'number' ? json.main.humidity : null,
      conditionLabel: json.weather?.[0]?.description
        ? json.weather[0].description.replace(/\b\w/g, (c) => c.toUpperCase())
        : 'Observed',
      observedAt: observedIso,
      retrievedAt: new Date().toISOString(),
      source: 'OpenWeatherMap API (metric)',
      dataClass: 'LIVE',
      stale: isTimestampStale(observedIso, 180),
    };

    const health: ConnectorHealth = {
      id: 'openweather',
      name: 'OpenWeatherMap API',
      endpoint: 'api.openweathermap.org/data/2.5/weather',
      status: 'LIVE_CONNECTED',
      lastChecked: new Date().toISOString(),
      latencyMs: Math.round(performance.now() - started),
      recordCount: 1,
      freshnessNote: `Live weather for ${obs.locationName}`,
    };

    res.json({ ok: true, data: obs, health });
  } catch (err) {
    const health: ConnectorHealth = {
      id: 'openweather',
      name: 'OpenWeatherMap API',
      endpoint: 'api.openweathermap.org/data/2.5/weather',
      status: 'OFFLINE_OR_TIMEOUT',
      lastChecked: new Date().toISOString(),
      latencyMs: Math.round(performance.now() - started),
      recordCount: 0,
      freshnessNote: 'OpenWeatherMap unavailable',
      errorMessage: err instanceof Error ? err.message : 'OpenWeather fetch error',
    };
    res.json({ ok: false, health });
  }
});

// 3. Copernicus Data Space Status & Sentinel-2 L2A Process API
app.get('/api/copernicus/status', async (_req, res) => {
  const started = performance.now();
  try {
    await getCopernicusAccessToken();
    const health: ConnectorHealth = {
      id: 'copernicus',
      name: 'Copernicus Data Space (OAuth2 + Process API)',
      endpoint: 'sh.dataspace.copernicus.eu/process/v1',
      status: 'LIVE_CONNECTED',
      lastChecked: new Date().toISOString(),
      latencyMs: Math.round(performance.now() - started),
      recordCount: 1,
      freshnessNote: 'OAuth2 Bearer token verified for Sentinel-2 L2A Process API',
    };
    res.json({ ok: true, health });
  } catch (err) {
    const health: ConnectorHealth = {
      id: 'copernicus',
      name: 'Copernicus Data Space (OAuth2 + Process API)',
      endpoint: 'identity.dataspace.copernicus.eu',
      status: 'OFFLINE_OR_TIMEOUT',
      lastChecked: new Date().toISOString(),
      latencyMs: Math.round(performance.now() - started),
      recordCount: 0,
      freshnessNote: 'Copernicus OAuth verification failed',
      errorMessage: err instanceof Error ? err.message : 'Copernicus auth error',
    };
    res.json({ ok: false, health });
  }
});

app.post('/api/copernicus/imagery', async (req, res) => {
  try {
    const token = await getCopernicusAccessToken();
    const lat = Number(req.body?.lat);
    const lon = Number(req.body?.lon);
    const mode = req.body?.mode === 'NDWI_FLOOD' ? 'NDWI_FLOOD' : 'TRUE_COLOR';

    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      res.status(400).json({ ok: false, error: 'Valid lat/lon required for Copernicus bbox.' });
      return;
    }

    // ~15km x 15km sector box around target coordinates
    const delta = 0.08;
    const bbox = [
      Number((lon - delta).toFixed(4)),
      Number((lat - delta).toFixed(4)),
      Number((lon + delta).toFixed(4)),
      Number((lat + delta).toFixed(4)),
    ];

    const toDate = new Date();
    const fromDate = new Date(toDate.getTime() - 45 * 86_400_000);

    const evalscript =
      mode === 'NDWI_FLOOD'
        ? `//VERSION=3
function setup() {
  return { input: ["B03", "B08", "B04", "B02"], output: { bands: 3 } };
}
function evaluatePixel(s) {
  let ndwi = (s.B03 - s.B08) / (s.B03 + s.B08 + 0.0001);
  if (ndwi > 0.15) return [0.08, 0.55, 1.0];
  return [2.2 * s.B04, 2.2 * s.B03, 2.2 * s.B02];
}`
        : `//VERSION=3
function setup() {
  return { input: ["B04", "B03", "B02"], output: { bands: 3 } };
}
function evaluatePixel(s) {
  return [2.6 * s.B04, 2.6 * s.B03, 2.6 * s.B02];
}`;

    const payload = {
      input: {
        bounds: { bbox },
        data: [
          {
            type: 'sentinel-2-l2a',
            dataFilter: {
              timeRange: {
                from: fromDate.toISOString(),
                to: toDate.toISOString(),
              },
              maxCloudCoverage: 45,
              mosaickingOrder: 'leastCC',
            },
          },
        ],
      },
      output: {
        width: 512,
        height: 512,
        responses: [{ identifier: 'default', format: { type: 'image/png' } }],
      },
      evalscript,
    };

    const procRes = await fetchWithTimeout(
      'https://sh.dataspace.copernicus.eu/api/v1/process',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      },
      18_000
    );

    if (!procRes.ok) {
      const errTxt = await procRes.text().catch(() => '');
      throw new Error(`Copernicus Process API HTTP ${procRes.status}: ${errTxt.slice(0, 180)}`);
    }

    const buf = Buffer.from(await procRes.arrayBuffer());
    const imageDataUrl = `data:image/png;base64,${buf.toString('base64')}`;

    res.json({
      ok: true,
      imageDataUrl,
      bbox,
      mode,
      timeRange: { from: fromDate.toISOString(), to: toDate.toISOString() },
      collection: 'sentinel-2-l2a',
      source: 'Copernicus Data Space Sentinel-2 L2A (leastCC mosaic)',
    });
  } catch (err) {
    res.status(502).json({
      ok: false,
      error: err instanceof Error ? err.message : 'Copernicus imagery retrieval failed',
    });
  }
});

// 4. Incidents & SOS endpoints
app.get('/api/incidents', (req, res) => {
  const regionId = typeof req.query.regionId === 'string' ? req.query.regionId : 'all-india';
  const list =
    regionId === 'all-india'
      ? incidentStore
      : incidentStore.filter((i) => i.regionId === regionId);
  res.json({ items: list, total: list.length, dataClass: 'DEMO' });
});

app.post('/api/incidents', (req, res) => {
  const result = validateAndNormalizeIncident(req.body, incidentStore);
  if (!result.ok || !result.data) {
    res.status(400).json({ ok: false, errors: result.errors, warnings: result.warnings });
    return;
  }
  incidentStore.unshift(result.data);
  res.status(201).json({ ok: true, item: result.data, warnings: result.warnings });
});

app.patch(
  '/api/incidents/:id/status',
  requireAuth,
  requireRole(['AUTHORITY', 'ADMIN']),
  (req: AuthRequest, res) => {
    const incident = incidentStore.find((item) => item.id === req.params.id);
    if (!incident) {
      res.status(404).json({ ok: false, error: 'Incident record not found.' });
      return;
    }
    const allowedStatuses = ['REPORTED', 'UNDER_REVIEW', 'VERIFIED', 'ASSIGNED', 'RESOLVED'];
    const nextStatus = typeof req.body?.status === 'string' ? req.body.status : '';
    if (!allowedStatuses.includes(nextStatus)) {
      res.status(400).json({ ok: false, error: 'Unsupported incident status transition.' });
      return;
    }
    incident.status = nextStatus as typeof incident.status;
    res.json({
      ok: true,
      item: incident,
      updatedBy: req.authUser?.email,
    });
  }
);

app.get('/api/authority/session-audit', requireAuth, requireRole(['AUTHORITY', 'ADMIN']), (req: AuthRequest, res) => {
  res.json({
    ok: true,
    operator: req.authUser,
    clearance: req.authUser?.role,
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/sos', (req, res) => {
  const regionId = typeof req.query.regionId === 'string' ? req.query.regionId : 'all-india';
  const list =
    regionId === 'all-india' ? sosStore : sosStore.filter((s) => s.regionId === regionId);
  res.json({ items: list, total: list.length, dataClass: 'DEMO' });
});

// 5. Emergency Assistant: Grounded NDMA/IMD RAG + Gemini Synthesis
app.post('/api/assistant/query', async (req, res) => {
  const query = typeof req.body?.query === 'string' ? req.body.query : '';
  const regionLabel = typeof req.body?.regionLabel === 'string' ? req.body.regionLabel : 'All India';
  const context = typeof req.body?.context === 'string' ? req.body.context : 'National monitoring active.';
  if (!query.trim()) {
    res.status(400).json({ ok: false, error: 'Query text is required.' });
    return;
  }

  const ragBase = queryRagAssistant(query, regionLabel, context);
  const geminiKey = process.env.GEMINI_API_KEY;

  if (!geminiKey) {
    res.json({ ok: true, response: ragBase, engine: 'LOCAL_RAG_ONLY' });
    return;
  }

  try {
    const promptText = [
      'You are the AegisAI Emergency Intelligence Console.',
      'RULES:',
      '1. Ground your answer strictly in the APPROVED NDMA/IMD PASSAGES and ACTIVE REGION CONTEXT provided below.',
      '2. NEVER invent local district officer phone numbers or unverified contacts. If asked for local contacts not in the passages, explicitly state they are unavailable and refer to 112 / 1078 / 1070 / 1077.',
      '3. Be concise, operational, structured, and preserve uncertainty caveats.',
      '',
      `ACTIVE REGION CONTEXT (${regionLabel}): ${context}`,
      'APPROVED PASSAGES:',
      ...ragBase.groundedPassages.map(
        (p) => `[${p.id}] ${p.title} (${p.sourceName}): ${p.content} Actions: ${p.actions.join(' | ')}`
      ),
      '',
      `OPERATOR/CITIZEN QUERY: ${query}`,
    ].join('\n');

    const gemRes = await fetchWithTimeout(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
        geminiKey
      )}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: promptText }] }],
          generationConfig: { temperature: 0.2, maxOutputTokens: 450 },
        }),
      },
      10_000
    );

    if (!gemRes.ok) {
      const errTxt = await gemRes.text().catch(() => '');
      throw new Error(`Gemini HTTP ${gemRes.status}: ${errTxt.slice(0, 140)}`);
    }

    const gemJson = (await gemRes.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const generated = gemJson.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!generated) {
      throw new Error('Gemini returned empty candidate text');
    }

    res.json({
      ok: true,
      engine: 'GEMINI_2_5_FLASH_RAG',
      response: {
        ...ragBase,
        structuredSummary: generated,
      },
    });
  } catch (err) {
    res.json({
      ok: true,
      engine: 'LOCAL_RAG_FALLBACK',
      geminiError: err instanceof Error ? err.message : 'Gemini unavailable',
      response: ragBase,
    });
  }
});

app.listen(PORT, () => {
  console.log(`[AegisAI API] Listening on http://localhost:${PORT}`);
});
