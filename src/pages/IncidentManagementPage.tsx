import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowUpDown,
  Columns3,
  Navigation,
  Plus,
  ShieldAlert,
  Table2,
  X,
} from 'lucide-react';
import {
  DISASTER_CATEGORY_LIST,
  DISASTER_STYLES,
  SEVERITY_STYLES,
  type DisasterCategory,
  type SeverityLevel,
} from '@/config/disasterStyles';
import { useAegis } from '@/context/AegisContext';
import { canPerformAuthorityAction } from '@/services/functionalTests';
import { AuthorityPageHeader, AuthoritySurface } from '@/components/authority/AuthorityPrimitives';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { HazardGlyph } from '@/components/ui/HazardGlyph';
import {
  DataClassBadge,
  EmptyRegionState,
  PanelHeader,
  RegionCodeChip,
  SeverityTag,
} from '@/components/ui/InstrumentPrimitives';
import type { IncidentReport, IncidentStatus } from '@/types/aegis';
import { cn, formatCoords, formatTimestampCompact } from '@/lib/utils';

const WORKFLOW_STEPS: IncidentStatus[] = [
  'REPORTED',
  'UNDER_REVIEW',
  'VERIFIED',
  'ASSIGNED',
  'RESOLVED',
];

const PAGE_SIZE = 8;

export const IncidentManagementPage: React.FC = () => {
  const {
    region,
    incidents,
    sosRequests,
    resources,
    userRole,
    addIncidentReport,
    updateIncidentStatus,
    resetToAllIndia,
  } = useAegis();
  const navigate = useNavigate();

  const [viewMode, setViewMode] = useState<'TABLE' | 'BOARD'>('TABLE');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | IncidentStatus>('ALL');
  const [sortBy, setSortBy] = useState<'reportedAt' | 'severity'>('reportedAt');
  const [sortAsc, setSortAsc] = useState(false);
  const [page, setPage] = useState(1);

  const [drawerIncidentId, setDrawerIncidentId] = useState<string | null>(null);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [pendingStatus, setPendingStatus] = useState<{ id: string; next: IncidentStatus } | null>(null);

  // New Incident Form
  const [formTitle, setFormTitle] = useState('');
  const [formCategory, setFormCategory] = useState<DisasterCategory>('flood');
  const [formSeverity, setFormSeverity] = useState<SeverityLevel>('HIGH');
  const [formLat, setFormLat] = useState(String(region.centroid[0].toFixed(4)));
  const [formLon, setFormLon] = useState(String(region.centroid[1].toFixed(4)));
  const [formLocation, setFormLocation] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formFeedback, setFormFeedback] = useState<{ ok: boolean; messages: string[] } | null>(null);

  const filteredIncidents = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = incidents.filter((inc) => {
      if (statusFilter !== 'ALL' && inc.status !== statusFilter) return false;
      if (q) {
        const hay = `${inc.id} ${inc.title} ${inc.locationName} ${inc.regionCode}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    return [...list].sort((a, b) => {
      const cmp =
        sortBy === 'reportedAt'
          ? Date.parse(a.reportedAt) - Date.parse(b.reportedAt)
          : SEVERITY_STYLES[a.severity].rank - SEVERITY_STYLES[b.severity].rank;
      return sortAsc ? cmp : -cmp;
    });
  }, [incidents, statusFilter, search, sortBy, sortAsc]);

  const totalPages = Math.max(1, Math.ceil(filteredIncidents.length / PAGE_SIZE));
  const pagedIncidents = useMemo(
    () => filteredIncidents.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [filteredIncidents, page]
  );

  const drawerIncident: IncidentReport | null = useMemo(
    () => incidents.find((i) => i.id === drawerIncidentId) ?? null,
    [incidents, drawerIncidentId]
  );

  const linkedSos = useMemo(
    () =>
      drawerIncident
        ? sosRequests.filter((s) => s.regionId === drawerIncident.regionId)
        : [],
    [drawerIncident, sosRequests]
  );

  const linkedResources = useMemo(
    () =>
      drawerIncident
        ? resources.filter((r) => r.regionId === drawerIncident.regionId)
        : [],
    [drawerIncident, resources]
  );

  const isAuthority = canPerformAuthorityAction(userRole);

  const handleSubmitIncident = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addIncidentReport({
      title: formTitle,
      category: formCategory,
      severity: formSeverity,
      lat: formLat,
      lon: formLon,
      locationName: formLocation,
      description: formDesc,
      source: 'Authority Incident Intake',
    });
    if (!res.ok) {
      setFormFeedback({ ok: false, messages: res.errors });
      return;
    }
    setFormFeedback({
      ok: true,
      messages: [`Validated & created ${res.item?.id}.`, ...res.warnings],
    });
    if (res.item) setDrawerIncidentId(res.item.id);
    setFormTitle('');
    setFormDesc('');
  };

  return (
    <div className="mx-auto flex max-w-[1600px] flex-col gap-4 p-5 sm:p-6">
      <AuthorityPageHeader
        title="Incident Management & Workflow Board"
        subtitle="Table & Kanban lifecycle view with linked SOS, resources, and coordinate validation"
        regionCode={region.code}
        regionName={region.name}
        badges={<DataClassBadge dataClass="DEMO" />}
        actions={
          <>
            <div className="flex overflow-hidden rounded-lg border border-[#293B52] bg-[#111C2E]">
              <button
                type="button"
                onClick={() => setViewMode('TABLE')}
                className={cn(
                  'inline-flex items-center gap-1.5 px-3 py-2 text-[12px] font-semibold',
                  viewMode === 'TABLE' ? 'bg-[#20324A] text-[#38BDF8]' : 'text-[#A7B4C7]'
                )}
              >
                <Table2 className="h-3.5 w-3.5" />
                <span>Table</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('BOARD')}
                className={cn(
                  'inline-flex items-center gap-1.5 border-l border-[#293B52] px-3 py-2 text-[12px] font-semibold',
                  viewMode === 'BOARD' ? 'bg-[#20324A] text-[#38BDF8]' : 'text-[#A7B4C7]'
                )}
              >
                <Columns3 className="h-3.5 w-3.5" />
                <span>Workflow Board</span>
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                setFormLat(String(region.centroid[0].toFixed(4)));
                setFormLon(String(region.centroid[1].toFixed(4)));
                setFormFeedback(null);
                setReportModalOpen(true);
              }}
              className="aegis-btn-primary flex items-center gap-1.5 px-3.5 py-2 text-[12px]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Log Incident</span>
            </button>
          </>
        }
      />

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search incident ID, title, or location..."
            className="h-9 w-64 rounded-lg border border-[#293B52] bg-[#17243A] px-3 text-[12px] text-[#F8FAFC] placeholder-[#7C8BA1]"
          />
          <select
            aria-label="Filter incident status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as 'ALL' | IncidentStatus);
              setPage(1);
            }}
            className="h-9 rounded-lg border border-[#293B52] bg-[#17243A] px-3 text-[12px] text-[#F8FAFC]"
          >
            <option value="ALL">All Stages</option>
            {WORKFLOW_STEPS.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => {
            if (sortBy === 'reportedAt') setSortAsc((v) => !v);
            else {
              setSortBy('reportedAt');
              setSortAsc(false);
            }
          }}
          className="aegis-btn-secondary inline-flex items-center gap-1.5 px-3 py-2 text-[12px]"
        >
          <ArrowUpDown className="h-3.5 w-3.5" />
          <span>Sort: {sortBy === 'reportedAt' ? 'Time' : 'Severity'}</span>
        </button>
      </div>

      {filteredIncidents.length === 0 ? (
        <EmptyRegionState regionName={region.name} regionCode={region.code} onReset={resetToAllIndia} />
      ) : viewMode === 'TABLE' ? (
        <AuthoritySurface className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-[13px]">
              <thead className="border-b border-[#293B52] bg-[#111C2E]">
                <tr className="aegis-label text-[11px]">
                  <th className="px-4 py-3">Incident ID</th>
                  <th className="px-3 py-3">Title &amp; Location</th>
                  <th className="px-3 py-3">Category</th>
                  <th className="px-3 py-3">
                    <button
                      type="button"
                      onClick={() => {
                        setSortBy('severity');
                        setSortAsc((v) => !v);
                      }}
                      className="inline-flex items-center gap-1 hover:text-[#38BDF8]"
                    >
                      Severity <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-3 py-3">Rescue Team</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#293B52]">
                {pagedIncidents.map((inc) => (
                  <tr
                    key={inc.id}
                    onClick={() => setDrawerIncidentId(inc.id)}
                    className="cursor-pointer transition-colors hover:bg-[#20324A]/65"
                  >
                    <td className="px-4 py-3 font-mono-tabular text-[12px] font-semibold text-[#38BDF8] whitespace-nowrap">
                      {inc.id}
                    </td>
                    <td className="px-3 py-3 max-w-[320px]">
                      <div className="truncate font-medium text-[#F8FAFC]">{inc.title}</div>
                      <div className="text-[11px] text-[#A7B4C7]">
                        {inc.regionCode} · {inc.locationName}
                      </div>
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 text-[12px] text-[#F8FAFC]">
                        <HazardGlyph category={inc.category} size={15} />
                        {DISASTER_STYLES[inc.category].shortLabel}
                      </span>
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      <SeverityTag severity={inc.severity} compact />
                    </td>
                    <td className="px-3 py-3 font-mono-tabular text-[11px] text-[#2DD4BF]">
                      {inc.assignedTeamId || 'Unassigned'}
                    </td>
                    <td className="px-3 py-3 font-mono-tabular text-[11px] text-[#F8FAFC]">
                      {inc.status}
                    </td>
                    <td className="px-4 py-3 text-right font-mono-tabular text-[11px] text-[#A7B4C7] whitespace-nowrap">
                      {formatTimestampCompact(inc.reportedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between border-t border-[#293B52] bg-[#111C2E] px-4 py-2.5 text-[12px] text-[#A7B4C7]">
            <span>
              Showing {pagedIncidents.length} of {filteredIncidents.length} incidents
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="aegis-btn-secondary px-2.5 py-1 text-[11px] disabled:opacity-40"
              >
                Prev
              </button>
              <span className="font-mono-tabular">
                {page} / {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="aegis-btn-secondary px-2.5 py-1 text-[11px] disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </AuthoritySurface>
      ) : (
        /* Kanban Workflow Board */
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3 lg:grid-cols-5">
          {WORKFLOW_STEPS.map((stage) => {
            const colItems = filteredIncidents.filter((i) => i.status === stage);
            return (
              <AuthoritySurface key={stage} className="flex min-h-[420px] flex-col overflow-hidden">
                <div className="flex items-center justify-between border-b border-[#293B52] bg-[#111C2E] px-3 py-2.5">
                  <span className="font-mono-tabular text-[11px] font-semibold text-[#F8FAFC]">
                    {stage.replace('_', ' ')}
                  </span>
                  <span className="rounded bg-[#17243A] px-1.5 py-0.5 font-mono-tabular text-[10px] text-[#38BDF8]">
                    {colItems.length}
                  </span>
                </div>
                <div className="flex-1 space-y-2.5 overflow-y-auto p-2.5">
                  {colItems.map((inc) => (
                    <button
                      key={inc.id}
                      type="button"
                      onClick={() => setDrawerIncidentId(inc.id)}
                      className="w-full rounded-lg border border-[#293B52] bg-[#111C2E] p-3 text-left hover:border-[#38BDF8] transition-colors"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-mono-tabular text-[10px] text-[#38BDF8]">{inc.id}</span>
                        <SeverityTag severity={inc.severity} compact />
                      </div>
                      <div className="mt-1.5 text-[12px] font-semibold text-[#F8FAFC] line-clamp-2">
                        {inc.title}
                      </div>
                      <div className="mt-1.5 text-[11px] text-[#A7B4C7]">
                        {inc.regionCode} · {inc.assignedTeamId || 'Unassigned'}
                      </div>
                    </button>
                  ))}
                </div>
              </AuthoritySurface>
            );
          })}
        </div>
      )}

      {/* Slide-Over Glass Incident Detail Drawer */}
      {drawerIncident && (
        <div className="fixed inset-0 z-[1800] flex justify-end bg-[#0B1220]/60 backdrop-blur-sm">
          <div className="flex-1" onClick={() => setDrawerIncidentId(null)} />
          <div className="glass-authority flex h-full w-full max-w-lg flex-col border-y-0 border-r-0">
            <PanelHeader
              title={`Incident Workspace · ${drawerIncident.id}`}
              rightSlot={
                <div className="flex items-center gap-2">
                  <DataClassBadge dataClass={drawerIncident.dataClass} />
                  <button
                    type="button"
                    onClick={() => setDrawerIncidentId(null)}
                    aria-label="Close incident drawer"
                    className="rounded-lg p-1 text-[#A7B4C7] hover:bg-[#20324A] hover:text-[#F8FAFC]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              }
            />

            <div className="flex-1 overflow-y-auto p-5 space-y-5 text-[13px]">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <RegionCodeChip code={drawerIncident.regionCode} name={drawerIncident.locationName} />
                  <SeverityTag severity={drawerIncident.severity} />
                </div>
                <h2 className="font-display text-[18px] font-bold text-[#F8FAFC]">
                  {drawerIncident.title}
                </h2>
                <p className="text-[#A7B4C7] leading-relaxed">{drawerIncident.description}</p>
              </div>

              {/* Status Controls */}
              <div className="rounded-xl border border-[#293B52] bg-[#111C2E] p-4 space-y-2.5">
                <div className="aegis-label">Workflow Status Transition</div>
                {isAuthority ? (
                  <div className="flex flex-wrap gap-1.5">
                    {WORKFLOW_STEPS.map((st) => (
                      <button
                        key={st}
                        type="button"
                        disabled={drawerIncident.status === st}
                        onClick={() => setPendingStatus({ id: drawerIncident.id, next: st })}
                        className={cn(
                          'rounded-lg border px-2.5 py-1.5 font-mono-tabular text-[11px]',
                          drawerIncident.status === st
                            ? 'border-[#2DD4BF]/60 bg-[#2DD4BF]/15 text-[#2DD4BF]'
                            : 'border-[#293B52] bg-[#17243A] text-[#A7B4C7] hover:border-[#38BDF8] hover:text-[#F8FAFC]'
                        )}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-[12px] text-[#F59E0B]">
                    <ShieldAlert className="h-4 w-4 shrink-0" />
                    <span>Authority role required to update workflow status.</span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#293B52] bg-[#111C2E] p-3.5 font-mono-tabular text-[11px]">
                <div>
                  <div className="text-[#7C8BA1]">Coordinates</div>
                  <div className="text-[#38BDF8]">{formatCoords(drawerIncident.lat, drawerIncident.lon)}</div>
                </div>
                <div>
                  <div className="text-[#7C8BA1]">Rescue Team</div>
                  <div className="text-[#2DD4BF]">{drawerIncident.assignedTeamId || 'Unassigned'}</div>
                </div>
                <div>
                  <div className="text-[#7C8BA1]">Verification</div>
                  <div className="text-[#F8FAFC]">{drawerIncident.verificationStatus}</div>
                </div>
                <div>
                  <div className="text-[#7C8BA1]">Reporter</div>
                  <div className="text-[#F8FAFC]">
                    {isAuthority ? drawerIncident.reporterLabel : 'REDACTED'}
                  </div>
                </div>
              </div>

              {/* Linked SOS & Resources */}
              <div className="space-y-2">
                <div className="aegis-label">Related SOS Requests ({linkedSos.length})</div>
                {linkedSos.length === 0 ? (
                  <div className="text-[12px] text-[#7C8BA1]">No SOS requests in this region.</div>
                ) : (
                  linkedSos.map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center justify-between rounded-lg border border-[#293B52] bg-[#111C2E] px-3 py-2 text-[12px]"
                    >
                      <span className="font-mono-tabular text-[#38BDF8]">{s.id}</span>
                      <span className="truncate mx-2 text-[#F8FAFC]">{s.locationName}</span>
                      <SeverityTag severity={s.severity} compact />
                    </div>
                  ))
                )}
              </div>

              <div className="space-y-2">
                <div className="aegis-label">Linked Regional Depots ({linkedResources.length})</div>
                {linkedResources.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center justify-between rounded-lg border border-[#293B52] bg-[#111C2E] px-3 py-2 text-[12px]"
                  >
                    <span className="text-[#F8FAFC]">{r.label}</span>
                    <span className="font-mono-tabular text-[#A7B4C7]">
                      {r.available} / {r.required} {r.unit}
                    </span>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => navigate('/routes')}
                className="aegis-btn-primary flex w-full items-center justify-center gap-1.5 py-2.5 text-[12px]"
              >
                <Navigation className="h-3.5 w-3.5" />
                <span>Open Evacuation &amp; Rescue Routing</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Incident Modal */}
      {reportModalOpen && (
        <div className="fixed inset-0 z-[1850] flex items-center justify-center bg-[#0B1220]/80 p-4 backdrop-blur-sm">
          <div className="glass-authority w-full max-w-lg rounded-xl overflow-hidden">
            <PanelHeader
              title="Submit Incident Report (Schema & Coordinate Validator)"
              rightSlot={
                <button
                  type="button"
                  onClick={() => setReportModalOpen(false)}
                  aria-label="Close modal"
                  className="text-[#A7B4C7] hover:text-[#F8FAFC]"
                >
                  <X className="h-4 w-4" />
                </button>
              }
            />
            <form onSubmit={handleSubmitIncident} className="p-4 space-y-3 text-[12px]">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="aegis-label">Incident Title *</label>
                  <input
                    type="text"
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="e.g., Bridge approach embankment washed out"
                    className="mt-1 h-9 w-full rounded-lg border border-[#293B52] bg-[#0B1220] px-3 text-[#F8FAFC]"
                  />
                </div>
                <div>
                  <label className="aegis-label">Category *</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as DisasterCategory)}
                    className="mt-1 h-9 w-full rounded-lg border border-[#293B52] bg-[#0B1220] px-2 text-[#F8FAFC]"
                  >
                    {DISASTER_CATEGORY_LIST.map((c) => (
                      <option key={c.id} value={c.id}>
                        {DISASTER_STYLES[c.id].label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="aegis-label">Severity</label>
                  <select
                    value={formSeverity}
                    onChange={(e) => setFormSeverity(e.target.value as SeverityLevel)}
                    className="mt-1 h-9 w-full rounded-lg border border-[#293B52] bg-[#0B1220] px-2 text-[#F8FAFC]"
                  >
                    <option value="CRITICAL">CRITICAL</option>
                    <option value="HIGH">HIGH</option>
                    <option value="MODERATE">MODERATE</option>
                    <option value="LOW">LOW</option>
                  </select>
                </div>
                <div>
                  <label className="aegis-label">Latitude (5°N–38°N) *</label>
                  <input
                    type="text"
                    value={formLat}
                    onChange={(e) => setFormLat(e.target.value)}
                    className="mt-1 h-9 w-full rounded-lg border border-[#293B52] bg-[#0B1220] px-3 font-mono-tabular text-[#F8FAFC]"
                  />
                </div>
                <div>
                  <label className="aegis-label">Longitude (66°E–99°E) *</label>
                  <input
                    type="text"
                    value={formLon}
                    onChange={(e) => setFormLon(e.target.value)}
                    className="mt-1 h-9 w-full rounded-lg border border-[#293B52] bg-[#0B1220] px-3 font-mono-tabular text-[#F8FAFC]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="aegis-label">Location</label>
                  <input
                    type="text"
                    value={formLocation}
                    onChange={(e) => setFormLocation(e.target.value)}
                    className="mt-1 h-9 w-full rounded-lg border border-[#293B52] bg-[#0B1220] px-3 text-[#F8FAFC]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="aegis-label">Description</label>
                  <textarea
                    rows={2}
                    value={formDesc}
                    onChange={(e) => setFormDesc(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#293B52] bg-[#0B1220] p-2.5 text-[#F8FAFC]"
                  />
                </div>
              </div>

              {formFeedback && (
                <div
                  className={cn(
                    'rounded-lg border p-2.5 text-[11px]',
                    formFeedback.ok
                      ? 'border-[#22C55E]/50 bg-[#22C55E]/10 text-[#22C55E]'
                      : 'border-[#EF4444]/60 bg-[#EF4444]/15 text-[#F87171]'
                  )}
                >
                  {formFeedback.messages.map((m, i) => (
                    <div key={i}>{m}</div>
                  ))}
                </div>
              )}

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReportModalOpen(false)}
                  className="aegis-btn-secondary px-3.5 py-2 text-[12px]"
                >
                  Close
                </button>
                <button type="submit" className="aegis-btn-primary px-3.5 py-2 text-[12px]">
                  Validate &amp; Submit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingStatus)}
        title="Confirm Incident Status Change"
        description={
          pendingStatus
            ? `Transition incident ${pendingStatus.id} to workflow stage "${pendingStatus.next}"?`
            : ''
        }
        confirmLabel="Confirm Transition"
        onConfirm={() => {
          if (pendingStatus) {
            updateIncidentStatus(pendingStatus.id, pendingStatus.next);
            setPendingStatus(null);
          }
        }}
        onCancel={() => setPendingStatus(null)}
      />
    </div>
  );
};
