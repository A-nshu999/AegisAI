import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import {
  Circle,
  MapContainer,
  Marker,
  Polyline,
  Popup,
  Rectangle,
  TileLayer,
  useMap,
  useMapEvents,
} from 'react-leaflet';
import { Layers, Maximize2, Minimize2, RotateCcw, Crosshair, Satellite } from 'lucide-react';
import { DISASTER_STYLES, SEVERITY_STYLES, type DisasterCategory } from '@/config/disasterStyles';
import { ALL_INDIA_REGION, INDIAN_REGIONS, type RegionConfig } from '@/config/regions';
import { ROUTE_STYLES } from '@/config/routeStyles';
import type { ComputedRoute, DisasterEvent, Facility, RescueTeam, RiskZone, SosRequest } from '@/types/aegis';
import { DataClassBadge, RegionCodeChip, SeverityTag } from '@/components/ui/InstrumentPrimitives';
import { cn, formatCoords, formatTimestampCompact } from '@/lib/utils';

export interface MapLayerVisibility {
  events: boolean;
  riskZones: boolean;
  stateBoundaries: boolean;
  districtBoundaries: boolean;
  rainfall: boolean; // NOT CONNECTED
  floodZones: boolean; // NOT CONNECTED
  shelters: boolean;
  hospitals: boolean;
  rescueResources: boolean;
  evacuationRoutes: boolean;
  rescueRoutes: boolean;
}

export const DEFAULT_MAP_LAYERS: MapLayerVisibility = {
  events: true,
  riskZones: true,
  stateBoundaries: true,
  districtBoundaries: false,
  rainfall: false,
  floodZones: false,
  shelters: true,
  hospitals: true,
  rescueResources: true,
  evacuationRoutes: true,
  rescueRoutes: true,
};

function hazardMarkerSvg(category: DisasterCategory): string {
  const spec = DISASTER_STYLES[category] ?? DISASTER_STYLES.other;
  const fill = spec.color;
  const stroke = spec.needsDarkOutline ? '#050B1F' : '#F8FBFF';
  switch (spec.shape) {
    case 'concentric':
      return `<circle cx="12" cy="12" r="7" fill="none" stroke="${fill}" stroke-width="1.8"/><circle cx="12" cy="12" r="3" fill="${fill}"/>`;
    case 'slope':
      return `<path d="M4 18L18 6V18H4Z" fill="${fill}" stroke="${stroke}" stroke-width="1.3"/>`;
    case 'droplet':
      return `<path d="M12 4C12 4 7 10 7 13.8C7 16.7 9.2 19 12 19C14.8 19 17 16.7 17 13.8C17 10 12 4 12 4Z" fill="${fill}" stroke="${stroke}" stroke-width="1.2"/>`;
    case 'rainbars':
      return `<rect x="6" y="7" width="12" height="5" rx="2" fill="${fill}"/><line x1="8" y1="14" x2="7" y2="19" stroke="${fill}" stroke-width="2"/><line x1="12" y1="14" x2="11" y2="19" stroke="${fill}" stroke-width="2"/><line x1="16" y1="14" x2="15" y2="19" stroke="${fill}" stroke-width="2"/>`;
    case 'peak':
      return `<path d="M4 18L10.5 6L14 12L16.5 8.5L20 18H4Z" fill="${fill}" stroke="#050B1F" stroke-width="1.5"/>`;
    case 'flame':
      return `<path d="M12.5 4C12.5 4 17 8 17 13C17 16.5 14.8 19 12 19C9.2 19 7 16.5 7 13.2C7 10.5 9 8.5 9.6 7.8C9.6 9.6 11 10.2 11 10.2C11 10.2 10.4 6.8 12.5 4Z" fill="${fill}" stroke="${stroke}" stroke-width="1.1"/>`;
    case 'cracked_hex':
      return `<polygon points="12,4 19,8 19,16 12,20 5,16 5,8" fill="${fill}" fill-opacity="0.7" stroke="${stroke}" stroke-width="1.3"/>`;
    case 'spiral':
      return `<circle cx="12" cy="12" r="3" fill="${fill}"/><path d="M12 5C16 5 18.5 8 18.5 12M12 19C8 19 5.5 16 5.5 12" stroke="${fill}" stroke-width="2" fill="none"/>`;
    case 'thermal':
      return `<circle cx="12" cy="12" r="4.5" fill="${fill}" stroke="${stroke}" stroke-width="1.2"/><circle cx="12" cy="12" r="8" stroke="${fill}" stroke-dasharray="2 3" stroke-width="1.5" fill="none"/>`;
    case 'burst':
      return `<circle cx="12" cy="10" r="5" fill="${fill}"/><line x1="8" y1="15" x2="6" y2="20" stroke="${fill}" stroke-width="2"/><line x1="12" y1="15" x2="12" y2="20" stroke="${fill}" stroke-width="2"/><line x1="16" y1="15" x2="18" y2="20" stroke="${fill}" stroke-width="2"/>`;
    case 'bolt':
      return `<path d="M13 4L6.5 13H11.5L10.5 20L17.5 11H12.5L13 4Z" fill="${fill}" stroke="#050B1F" stroke-width="1.4"/>`;
    default:
      return `<polygon points="12,4 20,12 12,20 4,12" fill="${fill}" stroke="${stroke}" stroke-width="1.2"/>`;
  }
}

function createEventIcon(evt: DisasterEvent, selected: boolean): L.DivIcon {
  const sev = SEVERITY_STYLES[evt.severity];
  const isCritical = evt.severity === 'CRITICAL';
  const size = selected ? 38 : 32;
  const ringStroke =
    evt.severity === 'LOW'
      ? `stroke="${sev.color}" stroke-dasharray="2.5 2.5" stroke-width="1.8"`
      : `stroke="${sev.color}" stroke-width="${isCritical ? 2.2 : 1.8}"`;

  const html = `
    <div style="position:relative;width:${size}px;height:${size}px;display:flex;align-items:center;justify-content:center;">
      <svg width="${size}" height="${size}" viewBox="0 0 36 36">
        ${
          isCritical
            ? `<circle cx="18" cy="18" r="15" fill="none" stroke="${sev.color}" stroke-width="1.4" stroke-opacity="0.7" class="aegis-pulse-ring"/>`
            : ''
        }
        <circle cx="18" cy="18" r="13.5" fill="#050B1F" fill-opacity="0.88" ${ringStroke}/>
        ${
          isCritical
            ? `<circle cx="18" cy="18" r="16.5" fill="none" stroke="${sev.color}" stroke-width="1" stroke-opacity="0.8"/>`
            : ''
        }
        ${
          selected
            ? `<circle cx="18" cy="18" r="17" fill="none" stroke="#00E5FF" stroke-width="2"/>`
            : ''
        }
        <g transform="translate(6,6)">${hazardMarkerSvg(evt.category)}</g>
        ${
          isCritical
            ? `<circle cx="29" cy="7" r="5" fill="#FF3B4E"/><text x="29" y="10" text-anchor="middle" fill="#FFF" font-size="8" font-family="IBM Plex Mono" font-weight="700">!</text>`
            : ''
        }
      </svg>
    </div>
  `;

  return L.divIcon({
    html,
    className: 'aegis-custom-div-icon',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

function createFacilityIcon(type: Facility['type']): L.DivIcon {
  const color = type === 'HOSPITAL' ? '#2DE2B6' : '#3D8BFF';
  const glyph = type === 'HOSPITAL' ? '+' : 'S';
  return L.divIcon({
    html: `<div style="width:20px;height:20px;border-radius:2px;background:#0A1736;border:1.5px solid ${color};color:${color};display:flex;align-items:center;justify-content:center;font-family:IBM Plex Mono;font-size:11px;font-weight:700;box-shadow:0 0 8px rgba(0,229,255,0.2)">${glyph}</div>`,
    className: 'aegis-facility-icon',
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });
}

function createTeamIcon(callsign: string, active: boolean): L.DivIcon {
  const color = active ? '#00E5FF' : '#8EA6C8';
  return L.divIcon({
    html: `<div style="padding:1px 4px;border-radius:2px;background:#050B1F;border:1.5px solid ${color};color:${color};font-family:IBM Plex Mono;font-size:9px;font-weight:600;white-space:nowrap">${callsign.slice(0, 9)}</div>`,
    className: 'aegis-team-icon',
    iconSize: [68, 18],
    iconAnchor: [34, 9],
  });
}

function createClusterIcon(count: number, hasCritical: boolean): L.DivIcon {
  const ring = hasCritical ? '#FF3B4E' : '#00E5FF';
  return L.divIcon({
    html: `<div style="width:32px;height:32px;border-radius:3px;background:#0A1736;border:2px solid ${ring};display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:IBM Plex Mono;color:#F8FBFF;box-shadow:0 0 12px rgba(0,229,255,0.22)"><span style="font-size:11px;font-weight:700;line-height:1">${count}</span><span style="font-size:7px;color:#8EA6C8">CLUST</span></div>`,
    className: 'aegis-cluster-icon',
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  });
}

const MapController: React.FC<{
  region: RegionConfig;
  routes: ComputedRoute[];
  mapRef: React.MutableRefObject<L.Map | null>;
  onCursorMove: (lat: number, lon: number) => void;
  onZoomChange: (z: number) => void;
}> = ({ region, routes, mapRef, onCursorMove, onZoomChange }) => {
  const map = useMap();
  const prevRegionId = useRef<string>(region.id);
  const prevRouteSig = useRef<string>('');

  useEffect(() => {
    mapRef.current = map;
    const container = map.getContainer();
    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            map.invalidateSize({ pan: false });
          })
        : null;
    ro?.observe(container);
    return () => ro?.disconnect();
  }, [map, mapRef]);

  useMapEvents({
    mousemove(e) {
      onCursorMove(e.latlng.lat, e.latlng.lng);
    },
    zoomend() {
      onZoomChange(map.getZoom());
    },
  });

  useEffect(() => {
    if (prevRegionId.current !== region.id) {
      prevRegionId.current = region.id;
      map.stop();
      map.invalidateSize({ pan: false });
      map.fitBounds(region.bounds, { padding: [24, 24], animate: true });
    }
  }, [region, map]);

  const routeSig = routes.map((r) => r.id).join('|');
  useEffect(() => {
    if (!routeSig || routeSig === prevRouteSig.current) {
      if (!routeSig) prevRouteSig.current = '';
      return;
    }
    prevRouteSig.current = routeSig;
    const pts = routes.flatMap((r) => r.geometry);
    if (pts.length > 1) {
      map.stop();
      map.invalidateSize({ pan: false });
      map.fitBounds(L.latLngBounds(pts), { padding: [44, 44], animate: true });
    }
  }, [routeSig, routes, map]);

  return null;
};

interface IndiaDisasterMapProps {
  region: RegionConfig;
  events: DisasterEvent[];
  selectedEventId?: string | null;
  onSelectEvent?: (evt: DisasterEvent) => void;
  riskZones?: RiskZone[];
  facilities?: Facility[];
  rescueTeams?: RescueTeam[];
  sosRequests?: SosRequest[];
  routes?: ComputedRoute[];
  selectedRouteId?: string | null;
  onSelectRoute?: (routeId: string) => void;
  onResetRegion?: () => void;
  heightClass?: string;
  showLayerPanel?: boolean;
  showLegend?: boolean;
}

export const IndiaDisasterMap: React.FC<IndiaDisasterMapProps> = ({
  region,
  events,
  selectedEventId,
  onSelectEvent,
  riskZones = [],
  facilities = [],
  rescueTeams = [],
  sosRequests = [],
  routes = [],
  selectedRouteId,
  onSelectRoute,
  onResetRegion,
  heightClass = 'h-[480px]',
  showLayerPanel = true,
  showLegend = true,
}) => {
  const [cursor, setCursor] = useState<{ lat: number; lon: number }>({
    lat: region.centroid[0],
    lon: region.centroid[1],
  });
  const [zoom, setZoom] = useState<number>(5);
  const [layers, setLayers] = useState<MapLayerVisibility>(DEFAULT_MAP_LAYERS);
  const [layerDrawerOpen, setLayerDrawerOpen] = useState(false);
  const [legendExpanded, setLegendExpanded] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [basemap, setBasemap] = useState<'NAVY' | 'SATELLITE'>('NAVY');
  const mapRef = useRef<L.Map | null>(null);

  const handleFit = () => {
    const map = mapRef.current;
    if (!map) return;
    map.stop();
    map.invalidateSize({ pan: false });
    const routePts = routes.flatMap((r) => r.geometry);
    if (routes.length > 0 && routePts.length > 1) {
      map.fitBounds(L.latLngBounds(routePts), { padding: [44, 44], animate: true });
      return;
    }
    map.fitBounds(region.bounds, { padding: [28, 28], animate: true });
  };

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      mapRef.current?.invalidateSize({ pan: false });
    });
    return () => cancelAnimationFrame(id);
  }, [fullscreen]);

  // Simple spatial clustering at national zoom <= 5
  const { singles, clusters } = useMemo(() => {
    if (zoom > 5 || events.length <= 6) {
      return { singles: events, clusters: [] as { id: string; lat: number; lon: number; items: DisasterEvent[] }[] };
    }
    const buckets = new Map<string, DisasterEvent[]>();
    for (const evt of events) {
      const key = `${Math.round(evt.lat / 3.5)}:${Math.round(evt.lon / 3.5)}`;
      const list = buckets.get(key) || [];
      list.push(evt);
      buckets.set(key, list);
    }
    const s: DisasterEvent[] = [];
    const c: { id: string; lat: number; lon: number; items: DisasterEvent[] }[] = [];
    buckets.forEach((items, key) => {
      if (items.length === 1) s.push(items[0]);
      else {
        const lat = items.reduce((a, b) => a + b.lat, 0) / items.length;
        const lon = items.reduce((a, b) => a + b.lon, 0) / items.length;
        c.push({ id: key, lat, lon, items });
      }
    });
    return { singles: s, clusters: c };
  }, [events, zoom]);

  const approxScaleKm = Math.max(10, Math.round(2500 / Math.pow(2, zoom - 3)));

  return (
    <div
      className={cn(
        'relative flex flex-col overflow-hidden rounded-[14px] border border-[#D5E0E8] bg-white shadow-[0_1px_3px_rgba(23,43,61,0.06)]',
        fullscreen ? 'fixed inset-3 z-[1900]' : heightClass
      )}
    >
      <div className="relative flex-1 min-h-0">
        <MapContainer
          center={region.centroid}
          zoom={region.id === ALL_INDIA_REGION.id ? 5 : 7}
          minZoom={4}
          maxZoom={17}
          zoomControl={true}
          className="h-full w-full"
        >
          {basemap === 'NAVY' ? (
            <TileLayer
              key="basemap-navy"
              url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}"
              attribution="&copy; Esri, HERE, Garmin, OpenStreetMap contributors"
              className="aegis-map-tiles"
            />
          ) : (
            <TileLayer
              key="basemap-satellite"
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
              attribution="&copy; Esri, Maxar, Earthstar Geographics, USDA FSA"
              className="aegis-map-satellite"
            />
          )}
          <TileLayer
            url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}"
            className="aegis-map-labels"
          />

          <MapController
            region={region}
            routes={routes}
            mapRef={mapRef}
            onCursorMove={(lat, lon) => setCursor({ lat, lon })}
            onZoomChange={setZoom}
          />

          {/* Selected State / UT Highlight Envelope (avoids overlapping grid boxes across All India) */}
          {layers.stateBoundaries &&
            region.id !== ALL_INDIA_REGION.id && (
              <Rectangle
                bounds={region.bounds}
                pathOptions={{
                  color: '#00E5FF',
                  weight: 1.6,
                  fillColor: '#00E5FF',
                  fillOpacity: 0.05,
                }}
              />
            )}

          {/* Optional State/District Reference Code Pins */}
          {layers.districtBoundaries &&
            INDIAN_REGIONS.map((st) => (
              <Marker
                key={`lbl-${st.id}`}
                position={st.centroid}
                icon={L.divIcon({
                  html: `<div style="font-family:IBM Plex Mono;font-size:9px;font-weight:600;color:#FF9933;background:rgba(5,11,31,0.75);border:1px solid rgba(255,153,51,0.35);padding:0 3px;border-radius:2px;">${st.code}</div>`,
                  className: 'aegis-state-code-pin',
                  iconSize: [24, 14],
                  iconAnchor: [12, 7],
                })}
              />
            ))}

          {/* Risk Zone Overlays */}
          {layers.riskZones &&
            riskZones.map((rz) => {
              const color =
                rz.riskLevel === 'INSUFFICIENT_DATA'
                  ? '#8EA6C8'
                  : SEVERITY_STYLES[rz.riskLevel].color;
              return (
                <Circle
                  key={rz.id}
                  center={[rz.lat, rz.lon]}
                  radius={rz.radiusKm * 1000}
                  pathOptions={{
                    color,
                    weight: 1.3,
                    dashArray: rz.riskLevel === 'INSUFFICIENT_DATA' ? '4 4' : undefined,
                    fillColor: color,
                    fillOpacity: 0.11,
                  }}
                >
                  <Popup>
                    <div className="min-w-[200px] space-y-1 text-[11px] text-[#050B1F]">
                      <div className="font-bold">
                        {rz.district || rz.regionName} ({rz.regionCode}) — {rz.hazard.toUpperCase()}
                      </div>
                      <div>
                        Risk: <strong>{rz.riskLevel}</strong>{' '}
                        {rz.riskScore !== null ? `(${rz.riskScore}/100)` : '(No score)'}
                      </div>
                      <div className="text-[10px] text-slate-600">{rz.limitations}</div>
                    </div>
                  </Popup>
                </Circle>
              );
            })}

          {/* Facilities (Shelters / Hospitals) */}
          {facilities
            .filter(
              (f) =>
                (f.type === 'HOSPITAL' && layers.hospitals) ||
                ((f.type === 'SHELTER' || f.type === 'RELIEF_CAMP') && layers.shelters)
            )
            .map((fac) => (
              <Marker
                key={fac.id}
                position={[fac.lat, fac.lon]}
                icon={createFacilityIcon(fac.type)}
              >
                <Popup>
                  <div className="min-w-[200px] space-y-1 text-[11px] text-[#050B1F]">
                    <div className="font-bold">{fac.name}</div>
                    <div>
                      {fac.type} · {fac.regionCode} · Cap: {fac.capacity ?? 'N/A'}
                    </div>
                    <div className="text-[10px] text-slate-600">
                      Source: {fac.source} [{fac.dataClass}]
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}

          {/* Rescue Teams */}
          {layers.rescueResources &&
            rescueTeams.map((team) => (
              <Marker
                key={team.id}
                position={[team.lastKnownPosition.lat, team.lastKnownPosition.lon]}
                icon={createTeamIcon(team.callsign, team.availability === 'DEPLOYED')}
              >
                <Popup>
                  <div className="min-w-[200px] space-y-1 text-[11px] text-[#050B1F]">
                    <div className="font-bold">{team.callsign}</div>
                    <div>
                      {team.agency} · {team.availability}
                    </div>
                    <div className="text-[10px] text-slate-600">
                      {team.lastKnownPosition.trackingAvailable
                        ? `Last known: ${formatTimestampCompact(team.lastKnownPosition.timestamp || '')}`
                        : 'NO LIVE TRACKING — Staging base shown'}
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}

          {/* SOS Markers */}
          {sosRequests.map((sos) => (
            <Circle
              key={sos.id}
              center={[sos.lat, sos.lon]}
              radius={1800}
              pathOptions={{
                color: '#FF3B4E',
                weight: 2,
                fillColor: '#FF3B4E',
                fillOpacity: 0.35,
              }}
            >
              <Popup>
                <div className="text-[11px] text-[#050B1F]">
                  <strong>{sos.id}</strong> ({sos.severity})<br />
                  {sos.locationName} · {sos.peopleCount ?? '?'} pax
                </div>
              </Popup>
            </Circle>
          ))}

          {/* Computed Road Routes (4 distinct styles + casings) */}
          {routes.map((route) => {
            const isCitizen = route.role.startsWith('citizen');
            if (isCitizen && !layers.evacuationRoutes) return null;
            if (!isCitizen && !layers.rescueRoutes) return null;

            const spec = ROUTE_STYLES[route.role];
            const isSelected = !selectedRouteId || selectedRouteId === route.id;
            return (
              <React.Fragment key={route.id}>
                {spec.casingColor && (
                  <Polyline
                    positions={route.geometry}
                    pathOptions={{
                      color: spec.casingColor,
                      weight: spec.casingWeight ?? 9,
                      opacity: isSelected ? 0.9 : 0.35,
                    }}
                  />
                )}
                <Polyline
                  positions={route.geometry}
                  pathOptions={{
                    color: spec.color,
                    weight: spec.weight,
                    dashArray: spec.dashArray,
                    opacity: isSelected ? 1 : 0.45,
                  }}
                  eventHandlers={{
                    click: () => onSelectRoute?.(route.id),
                  }}
                />
              </React.Fragment>
            );
          })}

          {/* Clustered Disaster Markers */}
          {layers.events &&
            clusters.map((cl) => (
              <Marker
                key={cl.id}
                position={[cl.lat, cl.lon]}
                icon={createClusterIcon(
                  cl.items.length,
                  cl.items.some((i) => i.severity === 'CRITICAL')
                )}
              >
                <Popup>
                  <div className="min-w-[210px] space-y-1 text-[11px] text-[#050B1F]">
                    <div className="font-bold">{cl.items.length} Clustered Events (Zoom in to expand)</div>
                    {cl.items.slice(0, 4).map((e) => (
                      <div key={e.id} className="border-t border-slate-200 pt-1">
                        <span className="font-mono font-semibold">{e.regionCode}</span> · {e.title} [{e.dataClass}]
                      </div>
                    ))}
                  </div>
                </Popup>
              </Marker>
            ))}

          {/* Single Disaster Markers */}
          {layers.events &&
            singles.map((evt) => (
              <Marker
                key={evt.id}
                position={[evt.lat, evt.lon]}
                icon={createEventIcon(evt, selectedEventId === evt.id)}
                eventHandlers={{
                  click: () => onSelectEvent?.(evt),
                }}
              >
                <Popup>
                  <div className="min-w-[240px] space-y-1.5 text-[11px] text-[#050B1F]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold">{evt.id}</span>
                      <span className="rounded bg-slate-900 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-amber-300">
                        {evt.dataClass}
                      </span>
                    </div>
                    <div className="font-semibold text-[12px]">{evt.title}</div>
                    <div>
                      {DISASTER_STYLES[evt.category].label} · <strong>{evt.severity}</strong> · {evt.status}
                    </div>
                    <div className="text-slate-700">
                      {evt.locationName} ({evt.regionName} [{evt.regionCode}])
                    </div>
                    <div className="font-mono text-[10px] text-slate-600">
                      {formatCoords(evt.lat, evt.lon)} · {formatTimestampCompact(evt.timestamp)}
                    </div>
                    <div className="text-[10px] text-slate-600">Source: {evt.source}</div>
                  </div>
                </Popup>
              </Marker>
            ))}
        </MapContainer>

        {/* Faint Graticule Overlay (pointer-events-none) */}
        <div className="aegis-graticule pointer-events-none absolute inset-0 z-[400]" />

        {/* Top-Right Floating Map Controls */}
        <div className="absolute right-3 top-3 z-[900] flex items-center gap-1.5">
          {/* Basemap Switcher: Map vs Satellite Imagery */}
          <div className="flex h-8 overflow-hidden rounded-[8px] border border-[#D5E0E8] bg-white/95 font-mono-tabular text-[11px] shadow-[0_2px_8px_rgba(23,43,61,0.12)] backdrop-blur-sm">
            <button
              type="button"
              onClick={() => setBasemap('NAVY')}
              title="Base Vector Map"
              className={cn(
                'px-2.5 transition-colors',
                basemap === 'NAVY'
                  ? 'bg-[#168A96] text-white font-semibold'
                  : 'text-[#63778A] hover:bg-[#EAF0F5] hover:text-[#172B3D]'
              )}
            >
              MAP
            </button>
            <button
              type="button"
              onClick={() => setBasemap('SATELLITE')}
              title="Satellite Imagery View"
              className={cn(
                'flex items-center gap-1 border-l border-[#E4EBF1] px-2.5 transition-colors',
                basemap === 'SATELLITE'
                  ? 'bg-[#168A96] text-white font-semibold'
                  : 'text-[#63778A] hover:bg-[#EAF0F5] hover:text-[#172B3D]'
              )}
            >
              <Satellite className="h-3.5 w-3.5" />
              <span>SAT</span>
            </button>
          </div>

          {onResetRegion && region.id !== ALL_INDIA_REGION.id && (
            <button
              type="button"
              onClick={onResetRegion}
              className="flex h-8 items-center gap-1 rounded-[8px] border border-[#D5E0E8] bg-white/95 px-2.5 font-mono-tabular text-[11px] font-semibold text-[#168A96] shadow-[0_2px_8px_rgba(23,43,61,0.12)] hover:border-[#168A96] hover:bg-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>INDIA</span>
            </button>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleFit();
            }}
            title="Fit map to active route or region bounds"
            className="flex h-8 items-center gap-1 rounded-[8px] border border-[#D5E0E8] bg-white/95 px-2.5 font-mono-tabular text-[11px] font-semibold text-[#172B3D] shadow-[0_2px_8px_rgba(23,43,61,0.12)] hover:border-[#168A96] hover:text-[#168A96]"
          >
            <Crosshair className="h-3.5 w-3.5" />
            <span>FIT</span>
          </button>

          {showLayerPanel && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setLayerDrawerOpen((v) => !v)}
                className={cn(
                  'flex h-8 items-center gap-1 rounded-[8px] border px-2.5 font-mono-tabular text-[11px] font-semibold shadow-[0_2px_8px_rgba(23,43,61,0.12)] transition-colors',
                  layerDrawerOpen
                    ? 'border-[#168A96] bg-[#168A96] text-white'
                    : 'border-[#D5E0E8] bg-white/95 text-[#172B3D] hover:border-[#168A96] hover:text-[#168A96]'
                )}
              >
                <Layers className="h-3.5 w-3.5" />
                <span>LAYERS</span>
              </button>
              {layerDrawerOpen && (
                <div className="absolute right-0 top-9 z-[1000] w-68 rounded-[12px] border border-[#D5E0E8] bg-white p-3 shadow-[0_14px_34px_rgba(23,43,61,0.16)]">
                  <div className="aegis-label mb-2 border-b border-[#E4EBF1] pb-1.5">
                    GIS Layer Control
                  </div>
                  <div className="space-y-1 text-[12px]">
                    {(
                      [
                        ['events', 'Disaster Events', true],
                        ['riskZones', 'Risk Zones', true],
                        ['stateBoundaries', 'State / UT Boundaries', true],
                        ['districtBoundaries', 'District Code Pins', true],
                        ['shelters', 'Relief Shelters', true],
                        ['hospitals', 'Emergency Hospitals', true],
                        ['rescueResources', 'Rescue Teams', true],
                        ['evacuationRoutes', 'Evacuation Routes', true],
                        ['rescueRoutes', 'Rescue Routes', true],
                        ['rainfall', 'Radar Rainfall Mosaic', false],
                        ['floodZones', 'CWC Flood Polygons', false],
                      ] as [keyof MapLayerVisibility, string, boolean][]
                    ).map(([key, label, connected]) => (
                      <label
                        key={key}
                        className={cn(
                          'flex items-center justify-between rounded-[6px] px-2 py-1',
                          connected ? 'cursor-pointer hover:bg-[#EAF0F5]' : 'opacity-55 cursor-not-allowed'
                        )}
                      >
                        <span className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            disabled={!connected}
                            checked={layers[key]}
                            onChange={() =>
                              setLayers((prev) => ({ ...prev, [key]: !prev[key] }))
                            }
                            className="accent-[#168A96]"
                          />
                          <span className="text-[#172B3D]">{label}</span>
                        </span>
                        {!connected && (
                          <span className="rounded border border-[#D5E0E8] bg-[#EAF0F5] px-1.5 py-0.5 font-mono-tabular text-[9px] text-[#8293A3]">
                            UNAVAILABLE
                          </span>
                        )}
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => setFullscreen((v) => !v)}
            aria-label={fullscreen ? 'Exit fullscreen map' : 'Fullscreen map'}
            className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#D5E0E8] bg-white/95 text-[#172B3D] shadow-[0_2px_8px_rgba(23,43,61,0.12)] hover:border-[#168A96] hover:text-[#168A96]"
          >
            {fullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </button>
        </div>

        {/* Bottom-Left Floating Map Legend */}
        {showLegend && (
          <div className="absolute bottom-3 left-3 z-[900] max-w-[270px]">
            <button
              type="button"
              onClick={() => setLegendExpanded((v) => !v)}
              className="rounded-[8px] border border-[#D5E0E8] bg-white/95 px-2.5 py-1.5 font-display text-[11px] font-semibold tracking-wide text-[#172B3D] shadow-[0_2px_8px_rgba(23,43,61,0.12)] hover:border-[#168A96]"
            >
              {legendExpanded ? 'Hide Map Legend ▾' : 'Map Legend ▸'}
            </button>
            {legendExpanded && (
              <div className="mt-1.5 max-h-60 w-68 overflow-y-auto rounded-[12px] border border-[#D5E0E8] bg-white p-3 text-[11px] shadow-[0_14px_34px_rgba(23,43,61,0.16)] space-y-2.5">
                <div>
                  <div className="aegis-label text-[10px] mb-1">Severity Rings (Independent)</div>
                  <div className="grid grid-cols-2 gap-1">
                    {(['CRITICAL', 'HIGH', 'MODERATE', 'LOW'] as const).map((s) => (
                      <SeverityTag key={s} severity={s} compact />
                    ))}
                  </div>
                </div>
                <div>
                  <div className="aegis-label text-[10px] mb-1">Data Classification</div>
                  <div className="flex flex-wrap gap-1">
                    <DataClassBadge dataClass="LIVE" />
                    <DataClassBadge dataClass="DEMO" />
                    <DataClassBadge dataClass="PREDICTED" />
                    <DataClassBadge dataClass="HISTORICAL" />
                  </div>
                </div>
                <div>
                  <div className="aegis-label text-[10px] mb-1">Hazard Categories</div>
                  <div className="grid grid-cols-2 gap-1">
                    {Object.values(DISASTER_STYLES).map((d) => (
                      <div key={d.id} className="flex items-center gap-1.5 text-[#172B3D]">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-sm"
                          style={{ backgroundColor: d.color }}
                        />
                        <span className="truncate text-[10px]">{d.shortLabel} · {d.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Map Readout Footer Bar */}
      <div className="flex h-7 shrink-0 items-center justify-between border-t border-[#E4EBF1] bg-white px-3 font-mono-tabular text-[11px] text-[#63778A]">
        <div className="flex items-center gap-3">
          <span>
            CURSOR{' '}
            <strong className="text-[#168A96]">
              {cursor.lat.toFixed(4)}°N, {cursor.lon.toFixed(4)}°E
            </strong>
          </span>
          <span className="hidden sm:inline">
            ZOOM <strong className="text-[#172B3D]">Z{zoom}</strong>
          </span>
          <span className="hidden md:inline-flex items-center gap-1">
            SCALE <span className="inline-block h-[2px] w-8 bg-[#168A96]" />{' '}
            <strong className="text-[#172B3D]">~{approxScaleKm} km</strong>
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1 font-semibold text-[#329779]">
            <span>▲ N</span>
          </span>
          <RegionCodeChip code={region.code} />
        </div>
      </div>
    </div>
  );
};
