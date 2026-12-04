import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Building2,
  ChevronDown,
  ChevronUp,
  Compass,
  Cross,
  Navigation,
  Settings2,
  ShieldAlert,
} from 'lucide-react';
import { ROUTE_STYLE_LIST, ROUTE_STYLES } from '@/config/routeStyles';
import { useAegis } from '@/context/AegisContext';
import { computeRoadRoutes } from '@/services/api';
import { haversineKm } from '@/services/preprocessing';
import { AuthorityPageHeader, AuthoritySurface } from '@/components/authority/AuthorityPrimitives';
import { IndiaDisasterMap } from '@/components/map/IndiaDisasterMap';
import {
  DataClassBadge,
  PanelHeader,
  RegionCodeChip,
  UnavailableBlock,
} from '@/components/ui/InstrumentPrimitives';
import type { ComputedRoute, Facility } from '@/types/aegis';
import {
  cn,
  formatDistanceMeters,
  formatDurationSeconds,
  formatTimestampCompact,
} from '@/lib/utils';

type FacilityFilter = 'ALL' | 'HOSPITAL' | 'SHELTER';
type RescueSubMode = 'UNIT_TO_SOS' | 'SOS_TO_CENTER';

export const EvacuationRoutesPage: React.FC = () => {
  const {
    region,
    events,
    facilities,
    sosRequests,
    rescueTeams,
    riskZones,
    resetToAllIndia,
  } = useAegis();
  const [searchParams] = useSearchParams();

  const initialMode = searchParams.get('mode') === 'RESCUE' ? 'RESCUE' : 'CITIZEN';
  const [mode, setMode] = useState<'CITIZEN' | 'RESCUE'>(initialMode);
  const [rescueSubMode, setRescueSubMode] = useState<RescueSubMode>('UNIT_TO_SOS');
  const [facilityFilter, setFacilityFilter] = useState<FacilityFilter>('ALL');

  const [selectedHotspotId, setSelectedHotspotId] = useState<string>(events[0]?.id ?? '');
  const [selectedSosId, setSelectedSosId] = useState<string>(
    searchParams.get('sos') || sosRequests[0]?.id || ''
  );
  const [selectedFacilityId, setSelectedFacilityId] = useState<string>(facilities[0]?.id ?? '');
  const [selectedTeamId, setSelectedTeamId] = useState<string>(
    searchParams.get('team') || rescueTeams[0]?.id || ''
  );

  const [useBrowserGps, setUseBrowserGps] = useState(false);
  const [gpsPoint, setGpsPoint] = useState<{ lat: number; lon: number } | null>(null);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [manualOrigin, setManualOrigin] = useState('');
  const [manualDest, setManualDest] = useState('');

  const [loading, setLoading] = useState(false);
  const [routeError, setRouteError] = useState<string | null>(null);
  const [routes, setRoutes] = useState<ComputedRoute[]>([]);
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const [directionsOpen, setDirectionsOpen] = useState(false);

  const activeHotspot = useMemo(
    () => events.find((e) => e.id === selectedHotspotId) ?? events[0] ?? null,
    [events, selectedHotspotId]
  );

  const activeSos = useMemo(
    () => sosRequests.find((s) => s.id === selectedSosId) ?? sosRequests[0] ?? null,
    [sosRequests, selectedSosId]
  );

  const activeTeam = useMemo(
    () => rescueTeams.find((t) => t.id === selectedTeamId) ?? rescueTeams[0] ?? null,
    [rescueTeams, selectedTeamId]
  );

  // Origin coordinates used for proximity sorting of Hospitals & Evacuation Shelters
  const proximityAnchor = useMemo(() => {
    if (mode === 'CITIZEN') {
      if (useBrowserGps && gpsPoint) return gpsPoint;
      if (activeHotspot) return { lat: activeHotspot.lat, lon: activeHotspot.lon };
    } else if (activeSos) {
      return { lat: activeSos.lat, lon: activeSos.lon };
    }
    return { lat: region.centroid[0], lon: region.centroid[1] };
  }, [mode, useBrowserGps, gpsPoint, activeHotspot, activeSos, region.centroid]);

  const candidateCenters = useMemo(() => {
    const targetRegionId =
      mode === 'CITIZEN' ? activeHotspot?.regionId : activeSos?.regionId;

    const matchesType = (f: Facility) => {
      if (facilityFilter === 'HOSPITAL') return f.type === 'HOSPITAL';
      if (facilityFilter === 'SHELTER') return f.type === 'SHELTER' || f.type === 'RELIEF_CAMP';
      return true;
    };

    const typedPool = facilities.filter(matchesType);
    const basePool = typedPool.length > 0 ? typedPool : facilities;
    const sameRegion = targetRegionId
      ? basePool.filter((f) => f.regionId === targetRegionId)
      : basePool;
    const finalPool = sameRegion.length > 0 ? sameRegion : basePool;

    return finalPool
      .map((f) => ({
        facility: f,
        distanceKm: haversineKm(proximityAnchor.lat, proximityAnchor.lon, f.lat, f.lon),
      }))
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }, [facilities, facilityFilter, mode, activeHotspot?.regionId, activeSos?.regionId, proximityAnchor]);

  const activeFacility = useMemo(
    () =>
      candidateCenters.find((c) => c.facility.id === selectedFacilityId)?.facility ??
      candidateCenters[0]?.facility ??
      null,
    [candidateCenters, selectedFacilityId]
  );

  const selectedRoute = useMemo(
    () => routes.find((r) => r.id === selectedRouteId) ?? routes[0] ?? null,
    [routes, selectedRouteId]
  );

  const handleRequestGps = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsPoint({ lat: pos.coords.latitude, lon: pos.coords.longitude });
        setUseBrowserGps(true);
      },
      () => setUseBrowserGps(false),
      { enableHighAccuracy: true, timeout: 6000 }
    );
  };

  const handleComputeRoutes = async (overrideFacility?: Facility) => {
    setLoading(true);
    setRouteError(null);
    setRoutes([]);

    const destFac = overrideFacility ?? activeFacility;
    let origin = { lat: 28.6139, lon: 77.209 };
    let originLabel = 'Selected Origin';
    let destination = { lat: 28.567, lon: 77.21 };
    let destinationLabel = 'Selected Destination';
    let destFacilityId: string | undefined;

    if (advancedOpen && manualOrigin.includes(',') && manualDest.includes(',')) {
      const [oLat, oLon] = manualOrigin.split(',').map((v) => Number(v.trim()));
      const [dLat, dLon] = manualDest.split(',').map((v) => Number(v.trim()));
      if (Number.isFinite(oLat) && Number.isFinite(oLon) && Number.isFinite(dLat) && Number.isFinite(dLon)) {
        origin = { lat: oLat, lon: oLon };
        originLabel = `Manual (${oLat.toFixed(4)}, ${oLon.toFixed(4)})`;
        destination = { lat: dLat, lon: dLon };
        destinationLabel = `Manual (${dLat.toFixed(4)}, ${dLon.toFixed(4)})`;
      }
    } else if (mode === 'CITIZEN' && activeHotspot && destFac) {
      origin = useBrowserGps && gpsPoint ? gpsPoint : { lat: activeHotspot.lat, lon: activeHotspot.lon };
      originLabel =
        useBrowserGps && gpsPoint
          ? 'Citizen GPS Location'
          : `${activeHotspot.locationName} (${activeHotspot.regionCode})`;
      destination = { lat: destFac.lat, lon: destFac.lon };
      destinationLabel = `${destFac.name} (${destFac.type} · ${destFac.regionCode})`;
      destFacilityId = destFac.id;
    } else if (mode === 'RESCUE' && rescueSubMode === 'SOS_TO_CENTER' && activeSos && destFac) {
      origin = { lat: activeSos.lat, lon: activeSos.lon };
      originLabel = `${activeSos.id}: ${activeSos.locationName}`;
      destination = { lat: destFac.lat, lon: destFac.lon };
      destinationLabel = `${destFac.name} (${destFac.type} · ${destFac.regionCode})`;
      destFacilityId = destFac.id;
    } else if (mode === 'RESCUE' && activeTeam && activeSos) {
      origin = {
        lat: activeTeam.lastKnownPosition.lat,
        lon: activeTeam.lastKnownPosition.lon,
      };
      originLabel = `${activeTeam.callsign} (${activeTeam.baseLocation})`;
      destination = { lat: activeSos.lat, lon: activeSos.lon };
      destinationLabel = `${activeSos.id}: ${activeSos.locationName}`;
    }

    const res = await computeRoadRoutes({
      origin,
      originLabel,
      destination,
      destinationLabel,
      destinationFacilityId: destFacilityId,
      mode,
      activeEvents: events,
      riskZones,
    });

    setLoading(false);
    if (!res.ok) {
      setRouteError(res.error || 'Routing service unavailable.');
      return;
    }
    setRoutes(res.routes);
    setSelectedRouteId(res.routes[0]?.id ?? null);
  };

  const showDestinationCenters = mode === 'CITIZEN' || rescueSubMode === 'SOS_TO_CENTER';

  return (
    <div className="mx-auto flex max-w-[1600px] flex-col gap-5 bg-[#F1F5F8] p-5 text-[#172B3D] sm:p-6">
      <AuthorityPageHeader
        eyebrow="ROUTING & CORRIDOR PLANNING"
        title="Evacuation & Rescue Routing Workspace"
        subtitle="Full-width OSRM road-network routing to verified relief shelters, camps, and hospitals"
        regionCode={region.code}
        regionName={region.name}
        actions={
          <div className="flex overflow-hidden rounded-[8px] border border-[#D5E0E8] bg-[#EAF0F5] p-0.5">
            <button
              type="button"
              onClick={() => setMode('CITIZEN')}
              className={cn(
                'rounded-[6px] px-3.5 py-1.5 text-[12px] font-semibold transition-colors',
                mode === 'CITIZEN' ? 'bg-[#168A96] text-white' : 'text-[#63778A] hover:text-[#172B3D]'
              )}
            >
              Citizen Evacuation
            </button>
            <button
              type="button"
              onClick={() => setMode('RESCUE')}
              className={cn(
                'rounded-[6px] px-3.5 py-1.5 text-[12px] font-semibold transition-colors',
                mode === 'RESCUE' ? 'bg-[#3678B8] text-white' : 'text-[#63778A] hover:text-[#172B3D]'
              )}
            >
              Rescue Dispatch
            </button>
          </div>
        }
      />

      {/* Full-Width 3-Column Routing Workspace: LEFT Controls | CENTER Map | RIGHT Comparison */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* LEFT: Origin, Destination & Preferences */}
        <AuthoritySurface className="flex flex-col p-4 space-y-4 lg:col-span-3">
          <PanelHeader
            title={mode === 'CITIZEN' ? 'Evacuation Parameters' : 'Rescue Dispatch Parameters'}
            accentColor="#168A96"
            className="px-0 pt-0 pb-2"
          />

          <div className="space-y-3 text-[12px]">
            {mode === 'CITIZEN' ? (
              <>
                <div>
                  <label className="aegis-label">Affected Area / Hotspot</label>
                  <select
                    aria-label="Affected Area or Hotspot"
                    value={activeHotspot?.id ?? ''}
                    onChange={(e) => setSelectedHotspotId(e.target.value)}
                    className="mt-1 h-9 w-full rounded-[8px] border border-[#D5E0E8] bg-white px-2.5 text-[#172B3D] focus:border-[#168A96] focus:outline-none"
                  >
                    {events.map((evt) => (
                      <option key={evt.id} value={evt.id}>
                        [{evt.regionCode}] {evt.title}
                      </option>
                    ))}
                  </select>
                </div>

                <label className="flex items-center justify-between rounded-[8px] border border-[#D5E0E8] bg-[#F1F5F8] px-3 py-2 text-[12px] text-[#172B3D]">
                  <span className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={useBrowserGps}
                      onChange={(e) => {
                        if (e.target.checked) handleRequestGps();
                        else setUseBrowserGps(false);
                      }}
                      className="accent-[#168A96]"
                    />
                    <span>Use my GPS origin</span>
                  </span>
                  <span className="font-mono-tabular text-[10px] font-semibold text-[#329779]">
                    {useBrowserGps && gpsPoint ? 'GPS OK' : 'HOTSPOT'}
                  </span>
                </label>
              </>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-1.5 rounded-[8px] border border-[#D5E0E8] bg-[#EAF0F5] p-1">
                  <button
                    type="button"
                    onClick={() => setRescueSubMode('UNIT_TO_SOS')}
                    className={cn(
                      'rounded-[6px] py-1.5 text-[11px] font-semibold transition-colors',
                      rescueSubMode === 'UNIT_TO_SOS'
                        ? 'bg-[#3678B8] text-white'
                        : 'text-[#63778A] hover:text-[#172B3D]'
                    )}
                  >
                    Unit → SOS
                  </button>
                  <button
                    type="button"
                    onClick={() => setRescueSubMode('SOS_TO_CENTER')}
                    className={cn(
                      'rounded-[6px] py-1.5 text-[11px] font-semibold transition-colors',
                      rescueSubMode === 'SOS_TO_CENTER'
                        ? 'bg-[#168A96] text-white'
                        : 'text-[#63778A] hover:text-[#172B3D]'
                    )}
                  >
                    SOS → Hospital
                  </button>
                </div>

                <div>
                  <label className="aegis-label">Target SOS Incident</label>
                  <select
                    aria-label="Target SOS Incident"
                    value={activeSos?.id ?? ''}
                    onChange={(e) => setSelectedSosId(e.target.value)}
                    className="mt-1 h-9 w-full rounded-[8px] border border-[#D5E0E8] bg-white px-2.5 text-[#172B3D] focus:border-[#168A96] focus:outline-none"
                  >
                    {sosRequests.map((s) => (
                      <option key={s.id} value={s.id}>
                        [{s.regionCode}] {s.id} · {s.locationName}
                      </option>
                    ))}
                  </select>
                </div>

                {rescueSubMode === 'UNIT_TO_SOS' && (
                  <div>
                    <label className="aegis-label">Origin Rescue Unit</label>
                    <select
                      aria-label="Origin Rescue Unit"
                      value={activeTeam?.id ?? ''}
                      onChange={(e) => setSelectedTeamId(e.target.value)}
                      className="mt-1 h-9 w-full rounded-[8px] border border-[#D5E0E8] bg-white px-2.5 text-[#172B3D] focus:border-[#168A96] focus:outline-none"
                    >
                      {rescueTeams.map((t) => (
                        <option key={t.id} value={t.id}>
                          [{t.regionCode}] {t.callsign} ({t.availability})
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </>
            )}

            {showDestinationCenters && (
              <>
                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label className="aegis-label">Evacuation Center Filter</label>
                    <span className="font-mono-tabular text-[10px] font-semibold text-[#168A96]">
                      {candidateCenters.length} centers
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-1 rounded-[8px] border border-[#D5E0E8] bg-[#EAF0F5] p-1">
                    {(
                      [
                        ['ALL', 'All Centers'],
                        ['HOSPITAL', 'Hospitals'],
                        ['SHELTER', 'Shelters'],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setFacilityFilter(id)}
                        className={cn(
                          'rounded-[6px] py-1 text-[10px] font-semibold transition-colors',
                          facilityFilter === id
                            ? id === 'HOSPITAL'
                              ? 'bg-[#329779] text-white'
                              : 'bg-[#168A96] text-white'
                            : 'text-[#63778A] hover:text-[#172B3D]'
                        )}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="aegis-label">Destination Hospital / Shelter</label>
                  <select
                    aria-label="Destination Hospital or Evacuation Shelter"
                    value={activeFacility?.id ?? ''}
                    onChange={(e) => setSelectedFacilityId(e.target.value)}
                    className="mt-1 h-9 w-full rounded-[8px] border border-[#D5E0E8] bg-white px-2.5 text-[#172B3D] focus:border-[#168A96] focus:outline-none"
                  >
                    {candidateCenters.map(({ facility: fac, distanceKm }) => (
                      <option key={fac.id} value={fac.id}>
                        [{fac.regionCode}] {fac.name} ({fac.type === 'HOSPITAL' ? 'Hospital' : 'Shelter'} ·{' '}
                        {distanceKm.toFixed(0)} km)
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}

            <div>
              <button
                type="button"
                onClick={() => setAdvancedOpen((v) => !v)}
                className="flex items-center gap-1.5 text-[11px] font-medium text-[#63778A] hover:text-[#168A96]"
              >
                <Settings2 className="h-3.5 w-3.5" />
                <span>{advancedOpen ? 'Hide Manual Coordinates' : 'Advanced Coordinate Override'}</span>
              </button>
              {advancedOpen && (
                <div className="mt-2 grid grid-cols-2 gap-2 rounded-[8px] border border-[#D5E0E8] bg-[#F1F5F8] p-2.5">
                  <input
                    type="text"
                    value={manualOrigin}
                    onChange={(e) => setManualOrigin(e.target.value)}
                    placeholder="Origin lat,lon"
                    className="h-8 rounded-[6px] border border-[#D5E0E8] bg-white px-2 font-mono-tabular text-[11px] text-[#172B3D] focus:border-[#168A96] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={manualDest}
                    onChange={(e) => setManualDest(e.target.value)}
                    placeholder="Dest lat,lon"
                    className="h-8 rounded-[6px] border border-[#D5E0E8] bg-white px-2 font-mono-tabular text-[11px] text-[#172B3D] focus:border-[#168A96] focus:outline-none"
                  />
                </div>
              )}
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={() => void handleComputeRoutes()}
              className="aegis-btn-primary flex w-full items-center justify-center gap-1.5 py-2.5 text-[12px]"
            >
              <Navigation className="h-3.5 w-3.5" />
              <span>{loading ? 'Querying OSRM...' : 'Compute Candidate Routes'}</span>
            </button>
          </div>

          {/* Permanent 4-Route Colour Legend */}
          <div className="mt-auto rounded-[12px] border border-[#D5E0E8] bg-[#F1F5F8] p-3 space-y-2">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#172B3D]">
              <Compass className="h-3.5 w-3.5 text-[#168A96]" />
              <span>Permanent Route Legend</span>
            </div>
            <div className="space-y-1.5 text-[11px]">
              {ROUTE_STYLE_LIST.map((r) => (
                <div key={r.id} className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <svg width="32" height="10" aria-hidden>
                      {r.casingColor && (
                        <line x1="2" y1="5" x2="30" y2="5" stroke="#263B4A" strokeWidth="7" strokeLinecap="round" />
                      )}
                      <line
                        x1="2"
                        y1="5"
                        x2="30"
                        y2="5"
                        stroke={r.color}
                        strokeWidth={r.weight === 6 ? 4 : 3}
                        strokeDasharray={r.dashArray}
                        strokeLinecap="round"
                      />
                    </svg>
                    <span className="text-[#63778A]">{r.label}</span>
                  </div>
                  <RegionCodeChip code={r.id.startsWith('citizen') ? 'EVAC' : 'SAR'} />
                </div>
              ))}
            </div>
          </div>
        </AuthoritySurface>

        {/* CENTER: Large Routing Map + Nearby Hospitals & Evacuation Centers Bar */}
        <div className="flex flex-col gap-3 lg:col-span-5">
          <div className="h-[520px]">
            <IndiaDisasterMap
              region={region}
              events={events}
              facilities={facilities}
              rescueTeams={rescueTeams}
              sosRequests={sosRequests}
              routes={routes}
              selectedRouteId={selectedRouteId}
              onSelectRoute={setSelectedRouteId}
              onResetRegion={resetToAllIndia}
              heightClass="h-full"
            />
          </div>

          <AuthoritySurface className="p-3.5">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Cross className="h-4 w-4 text-[#329779]" />
                <h2 className="font-display text-[13px] font-semibold text-[#172B3D]">
                  Nearest Hospitals &amp; Evacuation Centers
                </h2>
              </div>
              <span className="font-mono-tabular text-[10px] text-[#8293A3]">
                Click a facility to compute road evacuation corridor
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {candidateCenters.slice(0, 4).map(({ facility: fac, distanceKm }) => {
                const isSelected = activeFacility?.id === fac.id;
                const isHospital = fac.type === 'HOSPITAL';
                return (
                  <button
                    key={fac.id}
                    type="button"
                    onClick={() => {
                      setSelectedFacilityId(fac.id);
                      if (mode === 'RESCUE') setRescueSubMode('SOS_TO_CENTER');
                      void handleComputeRoutes(fac);
                    }}
                    className={cn(
                      'flex flex-col justify-between rounded-[10px] border p-2.5 text-left transition-colors',
                      isSelected
                        ? 'border-[#168A96] bg-[#E8F3F4]/70'
                        : 'border-[#D5E0E8] bg-[#F1F5F8] hover:border-[#168A96] hover:bg-white'
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1 rounded-[6px] border px-1.5 py-0.5 font-mono-tabular text-[10px] font-semibold',
                          isHospital
                            ? 'border-[#BCE2D3] bg-[#E8F4EF] text-[#329779]'
                            : 'border-[#C1D8EE] bg-[#EAF2FA] text-[#3678B8]'
                        )}
                      >
                        {isHospital ? (
                          <Cross className="h-2.5 w-2.5" />
                        ) : (
                          <Building2 className="h-2.5 w-2.5" />
                        )}
                        {fac.type === 'HOSPITAL' ? 'HOSPITAL' : fac.type === 'RELIEF_CAMP' ? 'RELIEF CAMP' : 'SHELTER'}
                      </span>
                      <span className="font-mono-tabular text-[10px] font-medium text-[#63778A]">
                        {distanceKm.toFixed(1)} km · {fac.regionCode}
                      </span>
                    </div>
                    <div className="mt-1.5 truncate text-[12px] font-semibold text-[#172B3D]">
                      {fac.name}
                    </div>
                    <div className="mt-0.5 flex items-center justify-between font-mono-tabular text-[10px] text-[#8293A3]">
                      <span>{fac.district}</span>
                      <span>Cap: {fac.capacity ?? 'N/A'}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </AuthoritySurface>
        </div>

        {/* RIGHT: Route Comparison & Directions */}
        <AuthoritySurface className="flex h-[680px] flex-col overflow-hidden lg:col-span-4">
          <PanelHeader title="Route Comparison & Safety" count={routes.length} accentColor="#168A96" />
          <div className="flex-1 overflow-y-auto p-4 space-y-3 text-[12px]">
            {routeError && (
              <UnavailableBlock
                title="ROUTING UNAVAILABLE — NO STRAIGHT-LINE SUBSTITUTE"
                reason={routeError}
                onRetry={() => void handleComputeRoutes()}
              />
            )}

            {!routeError && routes.length === 0 && (
              <div className="rounded-[12px] border border-[#D5E0E8] bg-[#F1F5F8] p-4 text-[12px] text-[#63778A]">
                Select origin and a destination Hospital or Evacuation Shelter on the left (or click any
                facility card below the map) and click{' '}
                <strong className="text-[#168A96]">Compute Candidate Routes</strong> to query live
                OSRM road-network corridors.
              </div>
            )}

            {routes.map((route, idx) => {
              const spec = ROUTE_STYLES[route.role];
              const isSelected = selectedRoute?.id === route.id;
              const titleColor =
                route.role.startsWith('citizen') ? '#329779' : route.role === 'rescue_primary' ? '#3678B8' : '#7771B9';
              return (
                <div
                  key={route.id}
                  onClick={() => setSelectedRouteId(route.id)}
                  className={cn(
                    'cursor-pointer rounded-[12px] border p-3.5 space-y-2.5 transition-colors',
                    isSelected
                      ? 'border-[#168A96] bg-[#E8F3F4]/50'
                      : 'border-[#D5E0E8] bg-white hover:border-[#168A96]'
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-[12px] font-semibold" style={{ color: titleColor }}>
                      {idx === 0 ? 'PRIMARY · ' : 'ALTERNATE · '}
                      {spec.label}
                    </span>
                    <DataClassBadge dataClass="LIVE" />
                  </div>

                  <div className="text-[11px] text-[#63778A]">
                    <span className="text-[#8293A3]">Destination:</span>{' '}
                    <span className="font-semibold text-[#172B3D]">{route.destinationLabel}</span>
                  </div>

                  <div className="grid grid-cols-3 divide-x divide-[#D5E0E8] rounded-[8px] border border-[#D5E0E8] bg-[#F1F5F8] py-2 text-center">
                    <div>
                      <div className="text-[10px] text-[#8293A3]">Distance</div>
                      <div className="font-mono-tabular text-[16px] font-bold text-[#172B3D]">
                        {formatDistanceMeters(route.distanceMeters)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-[#8293A3]">Est. Drive</div>
                      <div className="font-mono-tabular text-[16px] font-bold text-[#172B3D]">
                        {formatDurationSeconds(route.durationSeconds)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-[#8293A3]">ETA</div>
                      <div className="font-mono-tabular text-[14px] font-bold text-[#168A96]">
                        {new Date(route.etaIso).toTimeString().slice(0, 5)}
                      </div>
                    </div>
                  </div>

                  {route.mainRoads.length > 0 && (
                    <div className="text-[11px] text-[#63778A]">
                      Roads: <span className="font-medium text-[#172B3D]">{route.mainRoads.join(' · ')}</span>
                    </div>
                  )}

                  {route.hazardExposure.warnings.length > 0 && (
                    <div className="rounded-[8px] border border-[#F1C6C8] bg-[#FCEBEC] p-2 text-[11px] text-[#D45C61]">
                      <div className="flex items-center gap-1 font-semibold">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        <span>Hazard Exposure Warning</span>
                      </div>
                      {route.hazardExposure.warnings.map((w, i) => (
                        <div key={i}>• {w}</div>
                      ))}
                    </div>
                  )}

                  <div className="flex items-start gap-1.5 rounded-[8px] border border-[#EED6AA] bg-[#FBF3E5] p-2 text-[11px] text-[#172B3D]">
                    <ShieldAlert className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[#D69A3B]" />
                    <span>{route.safetyCaveat}</span>
                  </div>

                  {isSelected && route.steps.length > 0 && (
                    <div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDirectionsOpen((v) => !v);
                        }}
                        className="flex w-full items-center justify-between rounded-[8px] border border-[#D5E0E8] bg-[#EAF0F5] px-3 py-1.5 font-mono-tabular text-[11px] font-semibold text-[#168A96]"
                      >
                        <span>Turn-by-Turn ({route.steps.length} steps)</span>
                        {directionsOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                      </button>
                      {directionsOpen && (
                        <div className="mt-1.5 max-h-40 space-y-1 overflow-y-auto rounded-[8px] border border-[#D5E0E8] bg-[#F1F5F8] p-2.5 font-mono-tabular text-[10px]">
                          {route.steps.map((st, sIdx) => (
                            <div key={sIdx} className="flex justify-between gap-2 border-b border-[#E4EBF1] pb-1">
                              <span className="text-[#63778A]">
                                {sIdx + 1}. {st.instruction}
                              </span>
                              <span className="shrink-0 font-semibold text-[#172B3D]">
                                {formatDistanceMeters(st.distanceMeters)}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="font-mono-tabular text-[10px] text-[#8293A3]">
                    Calculated {formatTimestampCompact(route.calculatedAt)} · Road closures: NOT CONNECTED
                  </div>
                </div>
              );
            })}
          </div>
        </AuthoritySurface>
      </div>
    </div>
  );
};
