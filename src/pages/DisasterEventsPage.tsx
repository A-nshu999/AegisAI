import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUpDown, ChevronLeft, ChevronRight, Download, Eye, X } from 'lucide-react';
import { DISASTER_CATEGORY_LIST, DISASTER_STYLES, SEVERITY_STYLES } from '@/config/disasterStyles';
import { useAegis } from '@/context/AegisContext';
import {
  AuthorityGlassPanel,
  AuthorityPageHeader,
  AuthoritySurface,
} from '@/components/authority/AuthorityPrimitives';
import { HazardGlyph } from '@/components/ui/HazardGlyph';
import {
  DataClassBadge,
  EmptyRegionState,
  RegionCodeChip,
  SeverityTag,
} from '@/components/ui/InstrumentPrimitives';
import type { DisasterEvent } from '@/types/aegis';
import { formatCoords, formatTimestampCompact } from '@/lib/utils';

type SortKey = 'timestamp' | 'severity' | 'regionCode' | 'category';
const PAGE_SIZE = 12;

export const DisasterEventsPage: React.FC = () => {
  const { region, filteredEvents, alerts, incidents, resetFilters, selectedEventId, setSelectedEventId } =
    useAegis();

  const [sortKey, setSortKey] = useState<SortKey>('timestamp');
  const [sortAsc, setSortAsc] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [catFilter, setCatFilter] = useState<string>('ALL');
  const [showSourceCol, setShowSourceCol] = useState(true);
  const [page, setPage] = useState(1);
  const [drawerEvent, setDrawerEvent] = useState<DisasterEvent | null>(() =>
    filteredEvents.find((e) => e.id === selectedEventId) ?? null
  );

  const visibleEvents = useMemo(() => {
    const base = filteredEvents.filter((e) => {
      if (statusFilter !== 'ALL' && e.status !== statusFilter) return false;
      if (catFilter !== 'ALL' && e.category !== catFilter) return false;
      return true;
    });
    return [...base].sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'timestamp') cmp = Date.parse(a.timestamp) - Date.parse(b.timestamp);
      else if (sortKey === 'severity')
        cmp = SEVERITY_STYLES[a.severity].rank - SEVERITY_STYLES[b.severity].rank;
      else if (sortKey === 'regionCode') cmp = a.regionCode.localeCompare(b.regionCode);
      else cmp = a.category.localeCompare(b.category);
      return sortAsc ? cmp : -cmp;
    });
  }, [filteredEvents, statusFilter, catFilter, sortKey, sortAsc]);

  const totalPages = Math.max(1, Math.ceil(visibleEvents.length / PAGE_SIZE));

  useEffect(() => {
    setPage(1);
  }, [region.id, statusFilter, catFilter, filteredEvents.length]);

  const pagedEvents = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return visibleEvents.slice(start, start + PAGE_SIZE);
  }, [visibleEvents, page]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc((v) => !v);
    else {
      setSortKey(key);
      setSortAsc(false);
    }
  };

  const exportCsv = () => {
    const headers = [
      'ID',
      'Title',
      'Category',
      'Severity',
      'Status',
      'Region',
      'Location',
      'Lat',
      'Lon',
      'Timestamp',
      'Source',
      'DataClass',
    ];
    const rows = visibleEvents.map((e) => [
      e.id,
      `"${e.title.replace(/"/g, '""')}"`,
      e.category,
      e.severity,
      e.status,
      e.regionCode,
      `"${e.locationName.replace(/"/g, '""')}"`,
      e.lat,
      e.lon,
      e.timestamp,
      `"${e.source.replace(/"/g, '""')}"`,
      e.dataClass,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aegisai-events-${region.code.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex h-full min-h-0 flex-col gap-5 bg-[#0B1220] p-4 text-[#F8FAFC] sm:p-6">
      <AuthorityPageHeader
        title="Disaster Events Log"
        subtitle={`Normalized multi-source hazard feed · ${visibleEvents.length} matching records`}
        regionCode={region.code}
        regionName={region.name}
        actions={
          <>
            <select
              aria-label="Filter by hazard category"
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              className="h-9 rounded-lg border border-[#293B52] bg-[#111C2E] px-3 text-[12px] text-[#F8FAFC] focus:border-[#38BDF8] focus:outline-none"
            >
              <option value="ALL">All Hazards (12)</option>
              {DISASTER_CATEGORY_LIST.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by event status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-9 rounded-lg border border-[#293B52] bg-[#111C2E] px-3 text-[12px] text-[#F8FAFC] focus:border-[#38BDF8] focus:outline-none"
            >
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">ACTIVE</option>
              <option value="MONITORING">MONITORING</option>
              <option value="CONTAINED">CONTAINED</option>
            </select>

            <button
              type="button"
              onClick={() => setShowSourceCol((v) => !v)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#293B52] bg-[#17243A] px-3 text-[12px] font-medium text-[#A7B4C7] transition-colors hover:border-[#38BDF8] hover:text-[#F8FAFC]"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>{showSourceCol ? 'Hide Source' : 'Show Source'}</span>
            </button>

            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#293B52] bg-[#17243A] px-3 text-[12px] font-semibold text-[#F8FAFC] transition-colors hover:border-[#38BDF8] hover:bg-[#20324A]"
            >
              <Download className="h-3.5 w-3.5 text-[#38BDF8]" />
              <span>CSV Export</span>
            </button>
          </>
        }
      />

      <div className="relative flex min-h-0 flex-1 gap-4">
        <AuthoritySurface className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#293B52] bg-[#111C2E] px-4 py-3">
            <span className="font-display text-[13px] font-semibold text-[#F8FAFC]">
              Event Telemetry Matrix
            </span>
            <span className="font-mono-tabular text-[11px] text-[#A7B4C7]">
              {visibleEvents.length} EVENTS
            </span>
          </div>

          {visibleEvents.length === 0 ? (
            <div className="p-8">
              <EmptyRegionState
                regionName={region.name}
                regionCode={region.code}
                onReset={() => {
                  setStatusFilter('ALL');
                  setCatFilter('ALL');
                  resetFilters();
                }}
              />
            </div>
          ) : (
            <>
              <div className="flex-1 overflow-auto">
                <table className="w-full border-collapse text-left text-[12px]">
                  <thead className="sticky top-0 z-10 border-b border-[#293B52] bg-[#111C2E]">
                    <tr className="text-[11px] font-medium text-[#7C8BA1]">
                      <th className="px-4 py-2.5">Event ID</th>
                      <th className="px-3 py-2.5">
                        <button
                          type="button"
                          onClick={() => toggleSort('category')}
                          className="inline-flex items-center gap-1 hover:text-[#38BDF8]"
                        >
                          Type <ArrowUpDown className="h-3 w-3" />
                        </button>
                      </th>
                      <th className="px-3 py-2.5">Title &amp; Location</th>
                      <th className="px-3 py-2.5">
                        <button
                          type="button"
                          onClick={() => toggleSort('regionCode')}
                          className="inline-flex items-center gap-1 hover:text-[#38BDF8]"
                        >
                          Region <ArrowUpDown className="h-3 w-3" />
                        </button>
                      </th>
                      <th className="px-3 py-2.5">
                        <button
                          type="button"
                          onClick={() => toggleSort('severity')}
                          className="inline-flex items-center gap-1 hover:text-[#38BDF8]"
                        >
                          Severity <ArrowUpDown className="h-3 w-3" />
                        </button>
                      </th>
                      <th className="px-3 py-2.5">Class</th>
                      {showSourceCol && <th className="px-3 py-2.5">Source</th>}
                      <th className="px-4 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => toggleSort('timestamp')}
                          className="inline-flex items-center gap-1 hover:text-[#38BDF8]"
                        >
                          Timestamp <ArrowUpDown className="h-3 w-3" />
                        </button>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#293B52]">
                    {pagedEvents.map((evt) => {
                      const selected = drawerEvent?.id === evt.id;
                      return (
                        <tr
                          key={evt.id}
                          onClick={() => {
                            setDrawerEvent(evt);
                            setSelectedEventId(evt.id);
                          }}
                          className={`cursor-pointer transition-colors hover:bg-[#20324A] ${
                            selected ? 'bg-[#20324A]' : ''
                          }`}
                        >
                          <td className="px-4 py-2.5 font-mono-tabular text-[11px] font-medium text-[#38BDF8] whitespace-nowrap">
                            {evt.id}
                          </td>
                          <td className="px-3 py-2.5 whitespace-nowrap">
                            <span className="inline-flex items-center gap-1.5 text-[11px] text-[#F8FAFC]">
                              <span
                                className="h-2 w-2 rounded-full"
                                style={{ backgroundColor: DISASTER_STYLES[evt.category].color }}
                              />
                              <HazardGlyph category={evt.category} size={14} />
                              <span>{DISASTER_STYLES[evt.category].shortLabel}</span>
                            </span>
                          </td>
                          <td className="px-3 py-2.5 max-w-[320px]">
                            <div className="truncate font-medium text-[#F8FAFC]">{evt.title}</div>
                            <div className="truncate text-[11px] text-[#7C8BA1]">{evt.locationName}</div>
                          </td>
                          <td className="px-3 py-2.5 whitespace-nowrap">
                            <RegionCodeChip code={evt.regionCode} />
                          </td>
                          <td className="px-3 py-2.5 whitespace-nowrap">
                            <SeverityTag severity={evt.severity} compact />
                          </td>
                          <td className="px-3 py-2.5 whitespace-nowrap">
                            <DataClassBadge dataClass={evt.dataClass} />
                          </td>
                          {showSourceCol && (
                            <td className="px-3 py-2.5 max-w-[180px] truncate text-[11px] text-[#A7B4C7]">
                              {evt.source}
                            </td>
                          )}
                          <td className="px-4 py-2.5 text-right font-mono-tabular text-[11px] text-[#A7B4C7] whitespace-nowrap">
                            {formatTimestampCompact(evt.timestamp)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between border-t border-[#293B52] bg-[#111C2E] px-4 py-2.5 text-[12px] text-[#A7B4C7]">
                <span>
                  Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, visibleEvents.length)} of{' '}
                  {visibleEvents.length}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    aria-label="Previous events page"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#293B52] bg-[#17243A] text-[#F8FAFC] disabled:opacity-40 hover:border-[#38BDF8]"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>
                  <span className="px-2 font-mono-tabular text-[11px]">
                    {page} / {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    aria-label="Next events page"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#293B52] bg-[#17243A] text-[#F8FAFC] disabled:opacity-40 hover:border-[#38BDF8]"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </>
          )}
        </AuthoritySurface>

        {/* Glass Detail Drawer */}
        {drawerEvent && (
          <AuthorityGlassPanel className="flex w-full shrink-0 flex-col overflow-hidden lg:w-[380px]">
            <div className="flex items-center justify-between border-b border-[rgba(148,163,184,0.16)] px-4 py-3">
              <span className="font-mono-tabular text-[12px] font-semibold text-[#38BDF8]">
                {drawerEvent.id}
              </span>
              <div className="flex items-center gap-2">
                <DataClassBadge dataClass={drawerEvent.dataClass} />
                <button
                  type="button"
                  onClick={() => setDrawerEvent(null)}
                  aria-label="Close event drawer"
                  className="rounded-md p-1 text-[#A7B4C7] hover:bg-[#20324A] hover:text-[#F8FAFC]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 text-[12px]">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <RegionCodeChip code={drawerEvent.regionCode} name={drawerEvent.regionName} />
                  <SeverityTag severity={drawerEvent.severity} />
                </div>
                <h3 className="mt-2.5 font-display text-[16px] font-semibold text-[#F8FAFC]">
                  {drawerEvent.title}
                </h3>
                <p className="mt-1 text-[12px] text-[#A7B4C7]">{drawerEvent.locationName}</p>
              </div>

              <div className="rounded-lg border border-[#293B52] bg-[#111C2E] p-3 font-mono-tabular text-[11px] space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-[#7C8BA1]">Coordinates</span>
                  <span className="text-[#38BDF8]">{formatCoords(drawerEvent.lat, drawerEvent.lon)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#7C8BA1]">Observed</span>
                  <span className="text-[#F8FAFC]">{formatTimestampCompact(drawerEvent.timestamp)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#7C8BA1]">Retrieved</span>
                  <span className="text-[#F8FAFC]">{formatTimestampCompact(drawerEvent.retrievedAt)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#7C8BA1]">Validation</span>
                  <span className="text-[#2DD4BF]">{drawerEvent.validationStatus}</span>
                </div>
                {drawerEvent.magnitudeOrIntensity && (
                  <div className="flex justify-between">
                    <span className="text-[#7C8BA1]">Intensity</span>
                    <span className="text-[#F59E0B]">{drawerEvent.magnitudeOrIntensity}</span>
                  </div>
                )}
              </div>

              <div>
                <div className="mb-1 text-[11px] font-semibold text-[#A7B4C7]">Situation Summary</div>
                <p className="text-[12px] leading-relaxed text-[#F8FAFC]">{drawerEvent.description}</p>
              </div>

              {drawerEvent.uncertaintyNote && (
                <div className="rounded-lg border border-[#F59E0B]/40 bg-[#F59E0B]/10 p-2.5 text-[11px] text-[#F59E0B]">
                  {drawerEvent.uncertaintyNote}
                </div>
              )}

              <div>
                <div className="mb-1.5 text-[11px] font-semibold text-[#A7B4C7]">
                  Provenance &amp; Linked Records
                </div>
                <div className="text-[11px] text-[#7C8BA1]">Source: {drawerEvent.source}</div>
                <div className="mt-2 space-y-1.5">
                  {alerts
                    .filter((a) => a.eventId === drawerEvent.id)
                    .map((a) => (
                      <div
                        key={a.id}
                        className="rounded-lg border border-[#293B52] bg-[#111C2E] p-2.5 text-[11px]"
                      >
                        <span className="font-mono-tabular font-semibold text-[#F97316]">{a.id}</span> ·{' '}
                        {a.title}
                      </div>
                    ))}
                  {incidents
                    .filter((i) => drawerEvent.relatedIncidentIds?.includes(i.id))
                    .map((i) => (
                      <div
                        key={i.id}
                        className="rounded-lg border border-[#293B52] bg-[#111C2E] p-2.5 text-[11px]"
                      >
                        <span className="font-mono-tabular font-semibold text-[#38BDF8]">{i.id}</span> ·{' '}
                        {i.title}
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </AuthorityGlassPanel>
        )}
      </div>
    </div>
  );
};
