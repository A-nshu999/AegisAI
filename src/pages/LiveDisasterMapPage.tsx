import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  ChevronUp,
  Clock,
  Filter,
  Info,
  Navigation,
  Ruler,
  X,
} from 'lucide-react';
import { DISASTER_STYLES } from '@/config/disasterStyles';
import { useAegis } from '@/context/AegisContext';
import { haversineKm } from '@/services/preprocessing';
import { IndiaDisasterMap } from '@/components/map/IndiaDisasterMap';
import { MonitoringFilterRail } from '@/components/ops/MonitoringFilterRail';
import { HazardGlyph } from '@/components/ui/HazardGlyph';
import {
  DataClassBadge,
  RegionCodeChip,
  SeverityTag,
} from '@/components/ui/InstrumentPrimitives';
import { formatCoords, formatTimestampCompact } from '@/lib/utils';

export const LiveDisasterMapPage: React.FC = () => {
  const {
    region,
    resetToAllIndia,
    filteredEvents,
    riskZones,
    facilities,
    rescueTeams,
    sosRequests,
    selectedEventId,
    setSelectedEventId,
    filters,
    toggleCategory,
    resetFilters,
  } = useAegis();

  const navigate = useNavigate();
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);
  const [timelineOpen, setTimelineOpen] = useState(false);
  const [measureFromId, setMeasureFromId] = useState<string>('');
  const [measureToId, setMeasureToId] = useState<string>('');

  const selectedEvent = useMemo(
    () => filteredEvents.find((e) => e.id === selectedEventId) ?? filteredEvents[0] ?? null,
    [filteredEvents, selectedEventId]
  );

  const selectedRisk = useMemo(
    () =>
      selectedEvent
        ? riskZones.find((r) => r.regionId === selectedEvent.regionId) ?? null
        : null,
    [selectedEvent, riskZones]
  );

  const measuredKm = useMemo(() => {
    const a = filteredEvents.find((e) => e.id === measureFromId);
    const b = filteredEvents.find((e) => e.id === measureToId);
    if (!a || !b) return null;
    return haversineKm(a.lat, a.lon, b.lat, b.lon);
  }, [filteredEvents, measureFromId, measureToId]);

  return (
    /* Enterprise Full-Bleed GIS Workspace */
    <div className="flex h-full min-h-[540px] w-full flex-col overflow-hidden bg-[#F1F5F8]">
      {/* Docked Contextual Map Toolbar — never occludes zoom or MAP/SAT controls */}
      <div className="z-20 flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[#D5E0E8] bg-white px-4 py-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setLeftOpen((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-[8px] border px-2.5 py-1.5 text-[12px] font-semibold transition-colors ${
              leftOpen
                ? 'border-[#168A96] bg-[#168A96] text-white'
                : 'border-[#D5E0E8] bg-white text-[#172B3D] hover:bg-[#EAF0F5]'
            }`}
          >
            <Filter className="h-3.5 w-3.5" />
            <span>Filters ({filteredEvents.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setRightOpen((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-[8px] border px-2.5 py-1.5 text-[12px] font-semibold transition-colors ${
              rightOpen
                ? 'border-[#3678B8] bg-[#3678B8] text-white'
                : 'border-[#D5E0E8] bg-white text-[#172B3D] hover:bg-[#EAF0F5]'
            }`}
          >
            <Info className="h-3.5 w-3.5" />
            <span>Object Inspector</span>
          </button>

          <button
            type="button"
            onClick={() => setTimelineOpen((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-[8px] border px-2.5 py-1.5 text-[12px] font-semibold transition-colors ${
              timelineOpen
                ? 'border-[#168A96] bg-[#E8F3F4] text-[#168A96]'
                : 'border-[#D5E0E8] bg-white text-[#63778A] hover:text-[#172B3D]'
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
            <span>Timeline</span>
            {timelineOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
          </button>

          {filters.categories.length < 12 &&
            filters.categories.slice(0, 3).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => toggleCategory(cat)}
                className="hidden xl:inline-flex items-center gap-1 rounded-[6px] border border-[#D5E0E8] bg-[#EAF0F5] px-2 py-1 font-mono-tabular text-[10px] font-semibold text-[#172B3D]"
              >
                <span>{DISASTER_STYLES[cat].shortLabel}</span>
                <X className="h-2.5 w-2.5" />
              </button>
            ))}
          {(filters.categories.length < 12 || filters.severities.length < 4 || filters.timeWindow !== 'ALL' || filters.searchQuery) && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-[11px] font-semibold text-[#168A96] hover:underline"
            >
              Reset
            </button>
          )}
        </div>
        <span className="hidden md:inline font-mono-tabular text-[11px] font-medium text-[#63778A]">
          {region.name} ({region.code}) · {filteredEvents.length} Active Markers
        </span>
      </div>

      {/* Full-Canvas Map */}
      <div className="relative flex-1 min-h-0 overflow-hidden p-3">
        <IndiaDisasterMap
          region={region}
          events={filteredEvents}
          selectedEventId={selectedEvent?.id}
          onSelectEvent={(evt) => {
            setSelectedEventId(evt.id);
            setRightOpen(true);
          }}
          riskZones={riskZones}
          facilities={facilities}
          rescueTeams={rescueTeams}
          sosRequests={sosRequests}
          onResetRegion={resetToAllIndia}
          heightClass="h-full"
        />

        {/* Collapsible LEFT Floating Panel — positioned cleanly below map zoom controls */}
        {leftOpen && (
          <div className="glass-authority absolute bottom-12 left-6 top-[86px] z-[1050] flex w-[272px] flex-col overflow-hidden rounded-[12px]">
            <MonitoringFilterRail className="h-full border-0 bg-transparent shadow-none" />
          </div>
        )}

        {/* Collapsible RIGHT Floating Object Inspector — positioned cleanly below MAP/SAT & FIT controls */}
        {rightOpen && (
          <div className="glass-authority absolute bottom-12 right-6 top-16 z-[1050] flex w-[310px] flex-col overflow-hidden rounded-[12px]">
            <div className="flex items-center justify-between border-b border-[#E4EBF1] bg-white px-4 py-3">
              <span className="text-[12px] font-semibold uppercase tracking-wider text-[#172B3D]">
                Selected Object Detail
              </span>
              <button
                type="button"
                onClick={() => setRightOpen(false)}
                aria-label="Close inspector"
                className="rounded-[6px] p-1 text-[#8293A3] hover:bg-[#EAF0F5] hover:text-[#172B3D]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 text-[12px]">
              {selectedEvent ? (
                <>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <DataClassBadge dataClass={selectedEvent.dataClass} />
                      <SeverityTag severity={selectedEvent.severity} />
                    </div>
                    <div className="flex items-start gap-2.5 pt-1">
                      <HazardGlyph category={selectedEvent.category} size={20} className="shrink-0 mt-0.5" />
                      <div>
                        <div className="font-mono-tabular text-[11px] font-semibold text-[#168A96]">{selectedEvent.id}</div>
                        <h3 className="font-display text-[15px] font-semibold text-[#172B3D]">
                          {selectedEvent.title}
                        </h3>
                      </div>
                    </div>
                    <RegionCodeChip code={selectedEvent.regionCode} name={selectedEvent.locationName} />
                  </div>

                  <div className="rounded-[10px] border border-[#D5E0E8] bg-[#F1F5F8] p-3 font-mono-tabular text-[11px] space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-[#8293A3]">Coordinates</span>
                      <span className="font-semibold text-[#3678B8]">{formatCoords(selectedEvent.lat, selectedEvent.lon)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#8293A3]">Observed</span>
                      <span className="text-[#172B3D]">{formatTimestampCompact(selectedEvent.timestamp)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#8293A3]">Source</span>
                      <span className="text-[#172B3D] truncate max-w-[165px]">{selectedEvent.source}</span>
                    </div>
                  </div>

                  <p className="text-[12px] leading-relaxed text-[#63778A]">{selectedEvent.description}</p>

                  {selectedRisk && (
                    <div className="rounded-[10px] border border-[#D5E0E8] bg-[#F1F5F8] p-3 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-[#172B3D]">Regional Risk Context</span>
                        <SeverityTag severity={selectedRisk.riskLevel} compact />
                      </div>
                      <div className="text-[11px] text-[#63778A]">
                        Score: {selectedRisk.riskScore !== null ? `${selectedRisk.riskScore}/100` : 'Insufficient Data'}
                      </div>
                    </div>
                  )}

                  {/* Great-Circle Distance Measurement Tool */}
                  <div className="rounded-[10px] border border-[#D5E0E8] bg-[#F1F5F8] p-3 space-y-2">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#172B3D]">
                      <Ruler className="h-3.5 w-3.5 text-[#168A96]" />
                      <span>Straight-Line Distance Tool</span>
                    </div>
                    <select
                      aria-label="Measure from event"
                      value={measureFromId}
                      onChange={(e) => setMeasureFromId(e.target.value)}
                      className="h-8 w-full rounded-[6px] border border-[#D5E0E8] bg-white px-2 text-[11px] text-[#172B3D] focus:border-[#168A96] focus:outline-none"
                    >
                      <option value="">Origin event...</option>
                      {filteredEvents.map((e) => (
                        <option key={e.id} value={e.id}>
                          [{e.regionCode}] {e.id}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label="Measure to event"
                      value={measureToId}
                      onChange={(e) => setMeasureToId(e.target.value)}
                      className="h-8 w-full rounded-[6px] border border-[#D5E0E8] bg-white px-2 text-[11px] text-[#172B3D] focus:border-[#168A96] focus:outline-none"
                    >
                      <option value="">Target event...</option>
                      {filteredEvents.map((e) => (
                        <option key={e.id} value={e.id}>
                          [{e.regionCode}] {e.id}
                        </option>
                      ))}
                    </select>
                    {measuredKm !== null && (
                      <div className="font-mono-tabular text-[11px] font-semibold text-[#168A96]">
                        Great-circle distance: {measuredKm.toFixed(1)} km (straight-line)
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => navigate('/routes')}
                      className="aegis-btn-primary flex items-center justify-center gap-1.5 py-2 text-[12px]"
                    >
                      <Navigation className="h-3.5 w-3.5" />
                      <span>Compute Evacuation Route</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('/events')}
                      className="aegis-btn-secondary py-2 text-[12px]"
                    >
                      View Full Event Record
                    </button>
                  </div>
                </>
              ) : (
                <div className="text-[#63778A]">Select a marker on the map to inspect details.</div>
              )}
            </div>
          </div>
        )}

        {/* Collapsible BOTTOM Time-Based Event Timeline */}
        {timelineOpen && (
          <div className="glass-authority absolute bottom-11 inset-x-6 z-[1060] mx-auto max-w-[680px] rounded-[12px] p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#172B3D]">
                Chronological Observation Timeline ({filteredEvents.length} events)
              </span>
              <button
                type="button"
                onClick={() => setTimelineOpen(false)}
                className="text-[11px] font-medium text-[#63778A] hover:text-[#172B3D]"
              >
                Hide
              </button>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {filteredEvents.slice(0, 12).map((evt) => (
                <button
                  key={evt.id}
                  type="button"
                  onClick={() => {
                    setSelectedEventId(evt.id);
                    setRightOpen(true);
                  }}
                  className={`shrink-0 rounded-[8px] border px-3 py-2 text-left transition-colors ${
                    selectedEvent?.id === evt.id
                      ? 'border-[#168A96] bg-[#E8F3F4]'
                      : 'border-[#D5E0E8] bg-[#F1F5F8] hover:border-[#168A96] hover:bg-white'
                  }`}
                >
                  <div className="flex items-center gap-2 font-mono-tabular text-[10px]">
                    <span className="font-semibold text-[#168A96]">{evt.regionCode}</span>
                    <span className="text-[#8293A3]">{formatTimestampCompact(evt.timestamp)}</span>
                  </div>
                  <div className="mt-0.5 max-w-[180px] truncate text-[11px] font-semibold text-[#172B3D]">
                    {evt.title}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
