import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/context/AuthContext';
import {
  DISASTER_CATEGORY_LIST,
  type DisasterCategory,
  type SeverityLevel,
} from '@/config/disasterStyles';
import { ALL_INDIA_REGION, getRegionById, type DistrictConfig, type RegionConfig } from '@/config/regions';
import {
  fetchCopernicusStatus,
  fetchNasaFirmsFires,
  fetchRegionWeather,
  fetchUsgsEarthquakes,
} from '@/services/api';
import {
  DEMO_ALERTS,
  DEMO_DISASTER_EVENTS,
  DEMO_FACILITIES,
  DEMO_INCIDENTS,
  DEMO_RESCUE_TEAMS,
  DEMO_RESOURCES,
  DEMO_RISK_ZONES,
  DEMO_SITUATION_REPORTS,
  DEMO_SOS_REQUESTS,
  INITIAL_AGENTS,
} from '@/services/demoData';
import { validateAndNormalizeIncident, type RawIncidentInput } from '@/services/preprocessing';
import type {
  AgentNodeInfo,
  AlertItem,
  ConnectorHealth,
  DisasterEvent,
  Facility,
  IncidentReport,
  IncidentStatus,
  RescueTeam,
  ResourceItem,
  RiskZone,
  SituationReport,
  SosRequest,
  UserRole,
  WeatherObservation,
} from '@/types/aegis';

export interface ActiveFilters {
  categories: DisasterCategory[];
  severities: SeverityLevel[];
  timeWindow: 'ALL' | '1H' | '6H' | '24H' | '7D';
  searchQuery: string;
}

export interface AegisNotification {
  id: string;
  title: string;
  regionCode: string;
  severity: SeverityLevel;
  timestamp: string;
  route: string;
  read: boolean;
}

interface AegisContextValue {
  region: RegionConfig;
  district: DistrictConfig | null;
  setRegionId: (regionId: string, districtId?: string | null) => void;
  setDistrictId: (districtId: string | null) => void;
  resetToAllIndia: () => void;

  userRole: UserRole;
  setUserRole: (role: UserRole) => void;

  events: DisasterEvent[];
  filteredEvents: DisasterEvent[];
  alerts: AlertItem[];
  incidents: IncidentReport[];
  sosRequests: SosRequest[];
  facilities: Facility[];
  rescueTeams: RescueTeam[];
  resources: ResourceItem[];
  riskZones: RiskZone[];
  agents: AgentNodeInfo[];
  situationReports: SituationReport[];
  weather: WeatherObservation | null;
  connectors: ConnectorHealth[];
  lastSyncIso: string;
  isSyncing: boolean;
  refreshFeeds: () => void;

  selectedEventId: string | null;
  setSelectedEventId: (id: string | null) => void;

  filters: ActiveFilters;
  toggleCategory: (cat: DisasterCategory) => void;
  selectAllCategories: () => void;
  clearAllCategories: () => void;
  toggleSeverity: (sev: SeverityLevel) => void;
  setTimeWindow: (w: ActiveFilters['timeWindow']) => void;
  setSearchQuery: (q: string) => void;
  resetFilters: () => void;

  addIncidentReport: (raw: RawIncidentInput) => { ok: boolean; errors: string[]; warnings: string[]; item?: IncidentReport };
  updateIncidentStatus: (id: string, nextStatus: IncidentStatus, actor?: string) => boolean;
  submitCitizenSos: (input: {
    callerLabel: string;
    category: DisasterCategory;
    severity: SeverityLevel;
    lat: number;
    lon: number;
    locationName: string;
    peopleCount?: number;
    description: string;
  }) => { ok: boolean; error?: string; sos?: SosRequest };
  updateSosStatus: (id: string, status: SosRequest['status'], teamId?: string) => boolean;
  updateTeamAvailability: (teamId: string, availability: RescueTeam['availability'], assignmentId?: string) => boolean;
  generateSituationReport: () => SituationReport;
  commandPaletteOpen: boolean;
  setCommandPaletteOpen: (open: boolean) => void;

  notifications: AegisNotification[];
  markNotificationRead: (id: string) => void;
}

const AegisContext = createContext<AegisContextValue | null>(null);

const REGION_STORAGE_KEY = 'aegisai_selected_region_v2';
const ROLE_STORAGE_KEY = 'aegisai_user_role_v2';
const ALL_CATEGORIES = DISASTER_CATEGORY_LIST.map((c) => c.id);
const ALL_SEVERITIES: SeverityLevel[] = ['CRITICAL', 'HIGH', 'MODERATE', 'LOW'];

function getInitialRegionId(): string {
  if (typeof window === 'undefined') return ALL_INDIA_REGION.id;
  const params = new URLSearchParams(window.location.search);
  const urlRegion = params.get('region');
  if (urlRegion) return getRegionById(urlRegion).id;
  const saved = window.localStorage.getItem(REGION_STORAGE_KEY);
  if (saved) return getRegionById(saved).id;
  return ALL_INDIA_REGION.id; // First-time users ALWAYS start at All India
}

function getInitialDistrictId(regionId: string): string | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const dist = params.get('district');
  if (!dist) return null;
  const reg = getRegionById(regionId);
  return reg.districts.some((d) => d.id === dist) ? dist : null;
}

export const AegisProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthority } = useAuth();
  const [regionId, setRegionIdState] = useState<string>(getInitialRegionId);
  const [districtId, setDistrictIdState] = useState<string | null>(() =>
    getInitialDistrictId(getInitialRegionId())
  );
  const [userRole, setUserRoleState] = useState<UserRole>(() =>
    isAuthority ? 'AUTHORITY_COORDINATOR' : 'CITIZEN'
  );

  useEffect(() => {
    setUserRoleState(isAuthority ? 'AUTHORITY_COORDINATOR' : 'CITIZEN');
  }, [isAuthority]);

  const [incidents, setIncidents] = useState<IncidentReport[]>(DEMO_INCIDENTS);
  const [sosRequests, setSosRequests] = useState<SosRequest[]>(DEMO_SOS_REQUESTS);
  const [rescueTeamsState, setRescueTeamsState] = useState<RescueTeam[]>(DEMO_RESCUE_TEAMS);
  const [situationReports, setSituationReports] = useState<SituationReport[]>(DEMO_SITUATION_REPORTS);
  const [agents] = useState<AgentNodeInfo[]>(INITIAL_AGENTS);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);

  const [filters, setFilters] = useState<ActiveFilters>({
    categories: ALL_CATEGORIES,
    severities: ALL_SEVERITIES,
    timeWindow: 'ALL',
    searchQuery: '',
  });

  const [notifications, setNotifications] = useState<AegisNotification[]>(() =>
    DEMO_ALERTS.map((a) => ({
      id: `NOTIF-${a.id}`,
      title: a.title,
      regionCode: a.regionCode,
      severity: a.severity,
      timestamp: a.issuedAt,
      route: '/sos',
      read: false,
    }))
  );

  const region = useMemo(() => getRegionById(regionId), [regionId]);
  const district = useMemo(
    () => region.districts.find((d) => d.id === districtId) ?? null,
    [region, districtId]
  );

  const syncUrlAndStorage = useCallback((nextRegionId: string, nextDistrictId: string | null) => {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(REGION_STORAGE_KEY, nextRegionId);
    const url = new URL(window.location.href);
    if (nextRegionId === ALL_INDIA_REGION.id) {
      url.searchParams.delete('region');
      url.searchParams.delete('district');
    } else {
      url.searchParams.set('region', nextRegionId);
      if (nextDistrictId) url.searchParams.set('district', nextDistrictId);
      else url.searchParams.delete('district');
    }
    window.history.replaceState({}, '', url.toString());
  }, []);

  const setRegionId = useCallback(
    (nextId: string, nextDistrictId: string | null = null) => {
      const resolved = getRegionById(nextId).id;
      setRegionIdState(resolved);
      setDistrictIdState(nextDistrictId);
      syncUrlAndStorage(resolved, nextDistrictId);
    },
    [syncUrlAndStorage]
  );

  const setDistrictId = useCallback(
    (nextDistrict: string | null) => {
      setDistrictIdState(nextDistrict);
      syncUrlAndStorage(regionId, nextDistrict);
    },
    [regionId, syncUrlAndStorage]
  );

  const resetToAllIndia = useCallback(() => {
    setRegionId(ALL_INDIA_REGION.id, null);
  }, [setRegionId]);

  const setUserRole = useCallback(
    (role: UserRole) => {
      // Only allow AUTHORITY_COORDINATOR if verified server-side session holds Authority clearance
      if (role === 'AUTHORITY_COORDINATOR' && !isAuthority) {
        return;
      }
      setUserRoleState(role);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(ROLE_STORAGE_KEY, role);
      }
    },
    [isAuthority]
  );

  // Global keyboard shortcut Cmd/Ctrl + K for Command Palette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Live USGS Seismic Feed
  const usgsQuery = useQuery({
    queryKey: ['usgs-earthquakes'],
    queryFn: () => fetchUsgsEarthquakes(false),
    staleTime: 120_000,
    retry: 1,
  });

  // Live NASA FIRMS Active Fire Feed (via Express backend)
  const firmsQuery = useQuery({
    queryKey: ['nasa-firms-fires'],
    queryFn: fetchNasaFirmsFires,
    staleTime: 300_000,
    retry: 1,
  });

  // Live Copernicus OAuth2 + Process API Status
  const copernicusQuery = useQuery({
    queryKey: ['copernicus-status'],
    queryFn: fetchCopernicusStatus,
    staleTime: 300_000,
    retry: 1,
  });

  // Live OpenWeatherMap (via backend) or Open-Meteo fallback for selected region/district
  const weatherQuery = useQuery({
    queryKey: ['region-weather', region.id, district?.id ?? 'centroid'],
    queryFn: () => fetchRegionWeather(region.id, district?.lat, district?.lon),
    staleTime: 180_000,
    retry: 1,
  });

  const refreshFeeds = useCallback(() => {
    usgsQuery.refetch();
    firmsQuery.refetch();
    copernicusQuery.refetch();
    weatherQuery.refetch();
  }, [usgsQuery, firmsQuery, copernicusQuery, weatherQuery]);

  // Combine Live USGS + Live NASA FIRMS events (labeled LIVE) + Demo Events (labeled DEMO/PREDICTED/HISTORICAL)
  const events = useMemo(() => {
    const liveSeismic = usgsQuery.data?.data ?? [];
    const liveFires = firmsQuery.data?.data ?? [];
    return [...liveSeismic, ...liveFires, ...DEMO_DISASTER_EVENTS].sort(
      (a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp)
    );
  }, [usgsQuery.data, firmsQuery.data]);

  const filteredEvents = useMemo(() => {
    const now = Date.now();
    const windowMs: Record<ActiveFilters['timeWindow'], number> = {
      ALL: Infinity,
      '1H': 3_600_000,
      '6H': 6 * 3_600_000,
      '24H': 24 * 3_600_000,
      '7D': 7 * 24 * 3_600_000,
    };
    const cutoff = windowMs[filters.timeWindow];
    const q = filters.searchQuery.trim().toLowerCase();

    return events.filter((evt) => {
      if (region.id !== ALL_INDIA_REGION.id && evt.regionId !== region.id) {
        return false;
      }
      if (!filters.categories.includes(evt.category)) return false;
      if (!filters.severities.includes(evt.severity)) return false;
      if (cutoff !== Infinity && now - Date.parse(evt.timestamp) > cutoff) return false;
      if (q) {
        const hay = `${evt.id} ${evt.title} ${evt.locationName} ${evt.regionName} ${evt.regionCode} ${evt.district ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [events, region.id, filters]);

  const scopedAlerts = useMemo(
    () =>
      region.id === ALL_INDIA_REGION.id
        ? DEMO_ALERTS
        : DEMO_ALERTS.filter((a) => a.regionId === region.id),
    [region.id]
  );

  const scopedIncidents = useMemo(
    () =>
      region.id === ALL_INDIA_REGION.id
        ? incidents
        : incidents.filter((i) => i.regionId === region.id),
    [incidents, region.id]
  );

  const scopedSos = useMemo(
    () =>
      region.id === ALL_INDIA_REGION.id
        ? sosRequests
        : sosRequests.filter((s) => s.regionId === region.id),
    [sosRequests, region.id]
  );

  const scopedFacilities = useMemo(
    () =>
      region.id === ALL_INDIA_REGION.id
        ? DEMO_FACILITIES
        : DEMO_FACILITIES.filter((f) => f.regionId === region.id),
    [region.id]
  );

  const scopedTeams = useMemo(
    () =>
      region.id === ALL_INDIA_REGION.id
        ? rescueTeamsState
        : rescueTeamsState.filter((t) => t.regionId === region.id),
    [rescueTeamsState, region.id]
  );

  const scopedResources = useMemo(
    () =>
      region.id === ALL_INDIA_REGION.id
        ? DEMO_RESOURCES
        : DEMO_RESOURCES.filter((r) => r.regionId === region.id),
    [region.id]
  );

  const scopedRiskZones = useMemo(
    () =>
      region.id === ALL_INDIA_REGION.id
        ? DEMO_RISK_ZONES
        : DEMO_RISK_ZONES.filter((z) => z.regionId === region.id),
    [region.id]
  );

  const connectors = useMemo<ConnectorHealth[]>(() => {
    const list: ConnectorHealth[] = [];
    if (usgsQuery.data?.health) list.push(usgsQuery.data.health);
    if (weatherQuery.data?.health) list.push(weatherQuery.data.health);
    if (firmsQuery.data?.health) list.push(firmsQuery.data.health);
    if (copernicusQuery.data) list.push(copernicusQuery.data);
    list.push({
      id: 'osrm',
      name: 'OSRM Road Routing Service',
      endpoint: 'router.project-osrm.org/route/v1/driving',
      status: 'LIVE_CONNECTED',
      lastChecked: new Date().toISOString(),
      latencyMs: null,
      recordCount: 0,
      freshnessNote: 'Queried on-demand in Evacuation Routes (no live traffic/closures feed)',
    });
    return list;
  }, [usgsQuery.data?.health, weatherQuery.data?.health, firmsQuery.data?.health, copernicusQuery.data]);

  const toggleCategory = useCallback((cat: DisasterCategory) => {
    setFilters((f) => ({
      ...f,
      categories: f.categories.includes(cat)
        ? f.categories.filter((c) => c !== cat)
        : [...f.categories, cat],
    }));
  }, []);

  const selectAllCategories = useCallback(() => {
    setFilters((f) => ({ ...f, categories: ALL_CATEGORIES }));
  }, []);

  const clearAllCategories = useCallback(() => {
    setFilters((f) => ({ ...f, categories: [] }));
  }, []);

  const toggleSeverity = useCallback((sev: SeverityLevel) => {
    setFilters((f) => ({
      ...f,
      severities: f.severities.includes(sev)
        ? f.severities.filter((s) => s !== sev)
        : [...f.severities, sev],
    }));
  }, []);

  const setTimeWindow = useCallback((timeWindow: ActiveFilters['timeWindow']) => {
    setFilters((f) => ({ ...f, timeWindow }));
  }, []);

  const setSearchQuery = useCallback((searchQuery: string) => {
    setFilters((f) => ({ ...f, searchQuery }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters({
      categories: ALL_CATEGORIES,
      severities: ALL_SEVERITIES,
      timeWindow: 'ALL',
      searchQuery: '',
    });
  }, []);

  const addIncidentReport = useCallback(
    (raw: RawIncidentInput) => {
      const validation = validateAndNormalizeIncident(raw, incidents);
      if (!validation.ok || !validation.data) {
        return { ok: false, errors: validation.errors, warnings: validation.warnings };
      }
      setIncidents((prev) => [validation.data!, ...prev]);
      return {
        ok: true,
        errors: [],
        warnings: validation.warnings,
        item: validation.data,
      };
    },
    [incidents]
  );

  const updateIncidentStatus = useCallback(
    (id: string, nextStatus: IncidentStatus, actor = 'AUTHORITY_OPERATOR') => {
      if (userRole !== 'AUTHORITY_COORDINATOR') return false;
      setIncidents((prev) =>
        prev.map((inc) =>
          inc.id === id
            ? {
                ...inc,
                status: nextStatus,
                verificationStatus:
                  nextStatus === 'VERIFIED' || nextStatus === 'ASSIGNED' || nextStatus === 'RESOLVED'
                    ? 'VERIFIED'
                    : inc.verificationStatus,
                timeline: [
                  ...inc.timeline,
                  {
                    timestamp: new Date().toISOString(),
                    actor,
                    action: `Transitioned workflow status to ${nextStatus}.`,
                  },
                ],
              }
            : inc
        )
      );
      return true;
    },
    [userRole]
  );

  const submitCitizenSos: AegisContextValue['submitCitizenSos'] = useCallback((input) => {
    if (!Number.isFinite(input.lat) || !Number.isFinite(input.lon)) {
      return { ok: false, error: 'Valid GPS coordinates are required to log an SOS.' };
    }
    const targetRegion = getRegionById(region.id !== 'all-india' ? region.id : undefined);
    const id = `SOS-${targetRegion.code}-${Date.now().toString().slice(-4)}`;
    const nowIso = new Date().toISOString();
    const newSos: SosRequest = {
      id,
      callerLabel: input.callerLabel.trim() || 'Citizen Reporter',
      category: input.category,
      severity: input.severity,
      status: 'NEW',
      verificationStatus: 'PENDING_CHECK',
      regionId: targetRegion.id === 'all-india' ? 'delhi' : targetRegion.id,
      regionCode: targetRegion.id === 'all-india' ? 'IND' : targetRegion.code,
      locationName: input.locationName.trim() || 'Citizen GPS Fix',
      lat: Number(input.lat.toFixed(5)),
      lon: Number(input.lon.toFixed(5)),
      gpsAccuracyMeters: 25,
      peopleCount: input.peopleCount,
      description: input.description.trim() || 'Assistance requested.',
      reportedAt: nowIso,
      dataClass: 'DEMO',
      deliveryNotice:
        'PROTOTYPE CONFIRMATION ONLY: Saved to local AegisAI demonstration queue. Official ERSS 112 / SDRF dispatch is NOT connected — call 112 in a real emergency.',
      timeline: [{ timestamp: nowIso, note: 'SOS submitted via Citizen Interface.' }],
    };
    setSosRequests((prev) => [newSos, ...prev]);
    setNotifications((prev) => [
      {
        id: `NOTIF-${id}`,
        title: `NEW SOS (${newSos.severity}): ${newSos.locationName}`,
        regionCode: newSos.regionCode,
        severity: newSos.severity,
        timestamp: nowIso,
        route: '/sos',
        read: false,
      },
      ...prev,
    ]);
    return { ok: true, sos: newSos };
  }, [region.id]);

  const updateSosStatus = useCallback(
    (id: string, status: SosRequest['status'], teamId?: string) => {
      if (userRole !== 'AUTHORITY_COORDINATOR') return false;
      setSosRequests((prev) =>
        prev.map((s) =>
          s.id === id
            ? {
                ...s,
                status,
                assignedTeamId: teamId ?? s.assignedTeamId,
                verificationStatus: status !== 'NEW' ? 'VERIFIED' : s.verificationStatus,
                timeline: [
                  ...s.timeline,
                  {
                    timestamp: new Date().toISOString(),
                    note: teamId
                      ? `Updated status to ${status}; candidate team ${teamId} linked.`
                      : `Updated status to ${status}.`,
                  },
                ],
              }
            : s
        )
      );
      return true;
    },
    [userRole]
  );

  const updateTeamAvailability = useCallback(
    (teamId: string, availability: RescueTeam['availability'], assignmentId?: string) => {
      if (userRole !== 'AUTHORITY_COORDINATOR') return false;
      setRescueTeamsState((prev) =>
        prev.map((t) =>
          t.id === teamId
            ? {
                ...t,
                availability,
                currentAssignmentId: assignmentId !== undefined ? assignmentId : t.currentAssignmentId,
              }
            : t
        )
      );
      return true;
    },
    [userRole]
  );

  const generateSituationReport = useCallback(() => {
    const nowIso = new Date().toISOString();
    const id = `SITREP-${region.code}-${Date.now().toString().slice(-4)}`;
    const report: SituationReport = {
      id,
      title: `Situational Bulletin — ${region.name} (${region.code})`,
      disasterType: 'MULTI_HAZARD',
      regionId: region.id,
      regionCode: region.code,
      regionName: region.name,
      generatedAt: nowIso,
      status: 'DRAFT_AI_ASSISTED',
      classificationLine: 'AEGISAI REPORT GENERATION AGENT // DECISION SUPPORT DRAFT',
      summary: `Automated summary compiled from ${filteredEvents.length} filtered hazard event(s), ${scopedIncidents.length} incident record(s), and ${scopedSos.length} SOS request(s) within ${region.name} (${region.code}).`,
      affectedLocations:
        filteredEvents.slice(0, 5).map((e) => `${e.locationName} (${e.regionCode}) — ${e.title}`) ||
        ['No active events in current filter scope'],
      riskSummary:
        scopedRiskZones.length > 0
          ? scopedRiskZones
              .map(
                (z) =>
                  `${z.district || z.regionName}: ${z.riskLevel} (${
                    z.riskScore !== null ? `${z.riskScore}/100` : 'INSUFFICIENT_DATA'
                  })`
              )
              .join('; ')
          : 'No assessed risk zones in current region scope.',
      incidentSummary: `${scopedIncidents.length} incidents (${
        scopedIncidents.filter((i) => i.verificationStatus === 'VERIFIED').length
      } verified).`,
      rescueStatus: `${scopedTeams.length} teams indexed in scope (${
        scopedTeams.filter((t) => t.availability === 'AVAILABLE').length
      } available).`,
      resourceStatus: `${scopedResources.length} inventory depots tracked in scope.`,
      unresolvedGaps: [
        'Live road closure status from NHAI/PWD not connected.',
        'Demo dataset records remain labeled DEMO and require human verification.',
      ],
      recommendations: [
        'Validate candidate evacuation corridors with local District EOC before public broadcast.',
        'Review any INSUFFICIENT_DATA risk zones where local telemetry is offline.',
      ],
      dataSources: connectors.map((c) => ({
        name: c.name,
        retrievedAt: c.lastChecked,
        status: c.status,
      })),
      dataClass: 'DEMO',
    };
    setSituationReports((prev) => [report, ...prev]);
    return report;
  }, [region, filteredEvents, scopedIncidents, scopedSos, scopedRiskZones, scopedTeams, scopedResources, connectors]);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const value: AegisContextValue = {
    region,
    district,
    setRegionId,
    setDistrictId,
    resetToAllIndia,
    userRole,
    setUserRole,
    events,
    filteredEvents,
    alerts: scopedAlerts,
    incidents: scopedIncidents,
    sosRequests: scopedSos,
    facilities: scopedFacilities,
    rescueTeams: scopedTeams,
    resources: scopedResources,
    riskZones: scopedRiskZones,
    agents,
    situationReports,
    weather: weatherQuery.data?.data ?? null,
    connectors,
    lastSyncIso: usgsQuery.data?.health.lastChecked ?? new Date().toISOString(),
    isSyncing: usgsQuery.isFetching || weatherQuery.isFetching || firmsQuery.isFetching || copernicusQuery.isFetching,
    refreshFeeds,
    selectedEventId,
    setSelectedEventId,
    filters,
    toggleCategory,
    selectAllCategories,
    clearAllCategories,
    toggleSeverity,
    setTimeWindow,
    setSearchQuery,
    resetFilters,
    addIncidentReport,
    updateIncidentStatus,
    submitCitizenSos,
    updateSosStatus,
    updateTeamAvailability,
    generateSituationReport,
    commandPaletteOpen,
    setCommandPaletteOpen,
    notifications,
    markNotificationRead,
  };

  return <AegisContext.Provider value={value}>{children}</AegisContext.Provider>;
};

export function useAegis() {
  const ctx = useContext(AegisContext);
  if (!ctx) throw new Error('useAegis must be used inside AegisProvider');
  return ctx;
}
