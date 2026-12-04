import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Navigation, Plus, Radio, ShieldAlert, Truck, X } from 'lucide-react';
import { DISASTER_CATEGORY_LIST, SEVERITY_STYLES, type DisasterCategory, type SeverityLevel } from '@/config/disasterStyles';
import { useAegis } from '@/context/AegisContext';
import { canPerformAuthorityAction } from '@/services/functionalTests';
import { AuthorityPageHeader, AuthoritySurface } from '@/components/authority/AuthorityPrimitives';
import { IndiaDisasterMap } from '@/components/map/IndiaDisasterMap';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { HazardGlyph } from '@/components/ui/HazardGlyph';
import {
  DataClassBadge,
  PanelHeader,
  RegionCodeChip,
  SeverityTag,
} from '@/components/ui/InstrumentPrimitives';
import type { SosRequest } from '@/types/aegis';
import { cn, formatCoords, formatTimestampCompact } from '@/lib/utils';

const SOS_STAGES: { id: SosRequest['status']; label: string }[] = [
  { id: 'NEW', label: 'NEW' },
  { id: 'TRIAGED', label: 'TRIAGED' },
  { id: 'ASSIGNED', label: 'ASSIGNED' },
  { id: 'IN_PROGRESS', label: 'IN PROGRESS' },
  { id: 'RESOLVED', label: 'RESOLVED' },
];

function normalizeSosStage(st: SosRequest['status']): SosRequest['status'] {
  return st === 'TEAM_ASSIGNED' ? 'ASSIGNED' : st;
}

export const SosEmergencyPage: React.FC = () => {
  const {
    region,
    sosRequests,
    filteredEvents,
    facilities,
    rescueTeams,
    userRole,
    submitCitizenSos,
    updateSosStatus,
    resetToAllIndia,
  } = useAegis();

  const navigate = useNavigate();
  const [selectedSosId, setSelectedSosId] = useState<string | null>(sosRequests[0]?.id ?? null);
  const [statusFilter, setStatusFilter] = useState<'ALL' | SosRequest['status']>('ALL');
  const [selectedTeamId, setSelectedTeamId] = useState<string>(rescueTeams[0]?.id ?? '');
  const [sosModalOpen, setSosModalOpen] = useState(false);

  const [pendingAction, setPendingAction] = useState<{
    id: string;
    nextStatus: SosRequest['status'];
    teamId?: string;
  } | null>(null);

  // Prototype SOS intake form state
  const [callerLabel, setCallerLabel] = useState('');
  const [category, setCategory] = useState<DisasterCategory>('flood');
  const [severity, setSeverity] = useState<SeverityLevel>('CRITICAL');
  const [lat, setLat] = useState(region.centroid[0].toFixed(4));
  const [lon, setLon] = useState(region.centroid[1].toFixed(4));
  const [locationName, setLocationName] = useState('');
  const [peopleCount, setPeopleCount] = useState('2');
  const [description, setDescription] = useState('');
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const [submitReceipt, setSubmitReceipt] = useState<string | null>(null);

  const sortedSos = useMemo(
    () =>
      [...sosRequests]
        .filter((s) => statusFilter === 'ALL' || normalizeSosStage(s.status) === statusFilter)
        .sort((a, b) => SEVERITY_STYLES[b.severity].rank - SEVERITY_STYLES[a.severity].rank),
    [sosRequests, statusFilter]
  );

  const activeSos = useMemo(
    () => sortedSos.find((s) => s.id === selectedSosId) ?? sortedSos[0] ?? null,
    [sortedSos, selectedSosId]
  );

  const isAuthority = canPerformAuthorityAction(userRole);

  const requestBrowserLocation = () => {
    if (!navigator.geolocation) {
      setGpsStatus('Geolocation unavailable.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude.toFixed(5));
        setLon(pos.coords.longitude.toFixed(5));
        setGpsStatus(`GPS fix (±${Math.round(pos.coords.accuracy)}m)`);
      },
      (err) => setGpsStatus(`Denied: ${err.message}`),
      { enableHighAccuracy: true, timeout: 6000 }
    );
  };

  const handleCitizenSosSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = submitCitizenSos({
      callerLabel,
      category,
      severity,
      lat: Number(lat),
      lon: Number(lon),
      locationName,
      peopleCount: Number(peopleCount) || undefined,
      description,
    });
    if (res.ok && res.sos) {
      setSubmitReceipt(`Logged ${res.sos.id} in local queue — ${res.sos.deliveryNotice}`);
      setSelectedSosId(res.sos.id);
    } else {
      setSubmitReceipt(res.error || 'Submission failed.');
    }
  };

  const activeStage = activeSos ? normalizeSosStage(activeSos.status) : 'NEW';
  const activeStageIdx = SOS_STAGES.findIndex((s) => s.id === activeStage);

  return (
    <div className="mx-auto flex max-w-[1600px] flex-col gap-5 bg-[#F1F5F8] p-5 text-[#172B3D] sm:p-6">
      <AuthorityPageHeader
        eyebrow="EMERGENCY RESPONSE"
        title="SOS Priority Inbox & Triage"
        subtitle="Three-part dispatch workspace · Demonstration SOS queue (not connected to ERSS 112)"
        regionCode={region.code}
        regionName={region.name}
        badges={<DataClassBadge dataClass="DEMO" />}
        actions={
          <>
            <select
              aria-label="Filter SOS status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'ALL' | SosRequest['status'])}
              className="h-9 rounded-[8px] border border-[#D5E0E8] bg-white px-3 text-[12px] text-[#172B3D] focus:border-[#168A96] focus:outline-none"
            >
              <option value="ALL">All Statuses ({sosRequests.length})</option>
              {SOS_STAGES.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => {
                setSubmitReceipt(null);
                setSosModalOpen(true);
              }}
              className="aegis-btn-danger flex items-center gap-1.5 px-3.5 py-2 text-[12px]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Log Prototype SOS</span>
            </button>
          </>
        }
      />

      {/* 3-Part Priority Inbox Layout: LEFT List | CENTER Detail Dossier | RIGHT Map & Actions */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* LEFT: Compact Priority SOS List */}
        <AuthoritySurface className="flex h-[580px] flex-col overflow-hidden lg:col-span-3">
          <PanelHeader title="Priority Queue" count={sortedSos.length} accentColor="#D45C61" />
          <div className="flex-1 divide-y divide-[#E4EBF1] overflow-y-auto">
            {sortedSos.map((sos) => {
              const selected = activeSos?.id === sos.id;
              return (
                <button
                  key={sos.id}
                  type="button"
                  onClick={() => setSelectedSosId(sos.id)}
                  className={cn(
                    'w-full p-3.5 text-left transition-colors hover:bg-[#F1F5F8]',
                    sos.severity === 'CRITICAL' && 'border-l-[3px] border-l-[#D45C61]',
                    selected && 'bg-[#EAF0F5]'
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-tabular text-[11px] font-semibold text-[#168A96]">
                      {sos.id}
                    </span>
                    <SeverityTag severity={sos.severity} compact />
                  </div>
                  <div className="mt-1 truncate text-[13px] font-semibold text-[#172B3D]">
                    {sos.locationName}
                  </div>
                  <div className="mt-1 flex items-center justify-between text-[11px] text-[#63778A]">
                    <span>
                      {sos.regionCode} · {sos.peopleCount ?? '?'} pax
                    </span>
                    <span
                      className={cn(
                        'font-mono-tabular text-[10px] font-semibold',
                        normalizeSosStage(sos.status) === 'RESOLVED'
                          ? 'text-[#329779]'
                          : normalizeSosStage(sos.status) === 'NEW'
                            ? 'text-[#D45C61]'
                            : 'text-[#3678B8]'
                      )}
                    >
                      {normalizeSosStage(sos.status)}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-[10px] text-[#8293A3]">
                    <span>{sos.assignedTeamId || 'Unassigned'}</span>
                    <span>{formatTimestampCompact(sos.reportedAt)}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </AuthoritySurface>

        {/* CENTER: Selected SOS Dossier & Progression */}
        <AuthoritySurface className="flex h-[580px] flex-col overflow-hidden lg:col-span-5">
          <PanelHeader
            title={activeSos ? `SOS Dossier · ${activeSos.id}` : 'SOS Dossier'}
            accentColor="#D45C61"
            rightSlot={activeSos && <SeverityTag severity={activeSos.severity} />}
          />
          {!activeSos ? (
            <div className="p-6 text-[13px] text-[#63778A]">
              Select an SOS entry from the priority inbox.
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto p-5 space-y-5 text-[13px]">
              {/* 5-Stage Status Progression Bar */}
              <div>
                <div className="aegis-label mb-2">Response Lifecycle</div>
                <div className="grid grid-cols-5 gap-1.5">
                  {SOS_STAGES.map((st, idx) => {
                    const reached = idx <= activeStageIdx;
                    return (
                      <div
                        key={st.id}
                        className={cn(
                          'rounded-[8px] border px-1.5 py-2 text-center font-mono-tabular text-[10px] font-semibold',
                          reached
                            ? st.id === 'RESOLVED'
                              ? 'border-[#BCE2D3] bg-[#E8F4EF] text-[#329779]'
                              : 'border-[#168A96]/35 bg-[#E8F3F4] text-[#168A96]'
                            : 'border-[#D5E0E8] bg-[#EAF0F5] text-[#8293A3]'
                        )}
                      >
                        {st.label}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Description & Context */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <HazardGlyph category={activeSos.category} size={18} />
                  <h2 className="font-display text-[17px] font-semibold text-[#172B3D]">
                    {activeSos.locationName}
                  </h2>
                </div>
                <p className="leading-relaxed text-[#63778A]">{activeSos.description}</p>
              </div>

              {/* Metadata Grid */}
              <div className="grid grid-cols-2 gap-3 rounded-[12px] border border-[#D5E0E8] bg-[#F1F5F8] p-3.5 text-[12px]">
                <div>
                  <div className="text-[11px] text-[#8293A3]">Coordinates</div>
                  <div className="font-mono-tabular font-semibold text-[#3678B8]">
                    {formatCoords(activeSos.lat, activeSos.lon)}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[#8293A3]">Reporter / Contact</div>
                  <div className="font-semibold text-[#172B3D]">
                    {isAuthority ? activeSos.callerLabel : 'Restricted (Authority Only)'}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[#8293A3]">Affected Count</div>
                  <div className="font-mono-tabular font-medium text-[#172B3D]">{activeSos.peopleCount ?? 'Unknown'} persons</div>
                </div>
                <div>
                  <div className="text-[11px] text-[#8293A3]">Assigned Unit</div>
                  <div className="font-mono-tabular font-semibold text-[#329779]">
                    {activeSos.assignedTeamId || 'Unassigned'}
                  </div>
                </div>
              </div>

              {/* Prototype Non-Delivery Notice */}
              <div className="rounded-[10px] border border-[#EED6AA] bg-[#FBF3E5] p-3 text-[12px] text-[#172B3D]">
                {activeSos.deliveryNotice}
              </div>

              {/* Authority Triage & Assignment Actions */}
              <div className="rounded-[12px] border border-[#D5E0E8] bg-[#F1F5F8] p-4 space-y-3">
                <div className="aegis-label">Triage &amp; Team Assignment</div>
                {isAuthority ? (
                  <>
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        aria-label="Select rescue team to assign"
                        value={selectedTeamId}
                        onChange={(e) => setSelectedTeamId(e.target.value)}
                        className="h-9 flex-1 rounded-[8px] border border-[#D5E0E8] bg-white px-2.5 text-[12px] text-[#172B3D] focus:border-[#168A96] focus:outline-none"
                      >
                        {rescueTeams.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.callsign} ({t.regionCode} · {t.availability})
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() =>
                          setPendingAction({
                            id: activeSos.id,
                            nextStatus: 'ASSIGNED',
                            teamId: selectedTeamId,
                          })
                        }
                        className="aegis-btn-primary inline-flex h-9 items-center gap-1.5 px-3 text-[12px]"
                      >
                        <Truck className="h-3.5 w-3.5" />
                        <span>Assign Team</span>
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {SOS_STAGES.map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          disabled={activeStage === st.id}
                          onClick={() =>
                            setPendingAction({ id: activeSos.id, nextStatus: st.id })
                          }
                          className={cn(
                            'rounded-[8px] border px-2.5 py-1.5 font-mono-tabular text-[11px] font-semibold transition-colors',
                            activeStage === st.id
                              ? st.id === 'RESOLVED'
                                ? 'border-[#BCE2D3] bg-[#E8F4EF] text-[#329779]'
                                : 'border-[#168A96] bg-[#168A96] text-white'
                              : 'border-[#D5E0E8] bg-white text-[#63778A] hover:border-[#168A96] hover:text-[#172B3D]'
                          )}
                        >
                          {st.label}
                        </button>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="flex items-center gap-2 text-[12px] text-[#D69A3B]">
                    <ShieldAlert className="h-4 w-4 shrink-0" />
                    <span>Switch role to Authority in topbar to triage or assign teams.</span>
                  </div>
                )}
              </div>

              {/* Assignment History */}
              <div>
                <div className="aegis-label mb-2">Assignment &amp; Triage Log</div>
                <div className="space-y-2 border-l-2 border-[#D5E0E8] pl-3">
                  {activeSos.timeline.map((item, idx) => (
                    <div key={idx} className="text-[12px]">
                      <div className="font-mono-tabular text-[10px] font-semibold text-[#3678B8]">
                        {formatTimestampCompact(item.timestamp)}
                      </div>
                      <div className="text-[#63778A]">{item.note}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </AuthoritySurface>

        {/* RIGHT: Map Location & Response Actions */}
        <div className="flex h-[580px] flex-col gap-4 lg:col-span-4">
          <div className="flex-1 min-h-0">
            <IndiaDisasterMap
              region={region}
              events={filteredEvents}
              sosRequests={sortedSos}
              facilities={facilities}
              rescueTeams={rescueTeams}
              onResetRegion={resetToAllIndia}
              heightClass="h-full"
            />
          </div>

          {activeSos && (
            <AuthoritySurface className="p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-display text-[13px] font-semibold text-[#172B3D]">
                  Quick Response Actions
                </span>
                <RegionCodeChip code={activeSos.regionCode} />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => navigate(`/routes?mode=RESCUE&sos=${activeSos.id}`)}
                  className="aegis-btn-primary flex items-center justify-center gap-1.5 py-2 text-[12px]"
                >
                  <Navigation className="h-3.5 w-3.5" />
                  <span>Compute Rescue Route</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/incidents')}
                  className="aegis-btn-secondary py-2 text-[12px]"
                >
                  Open Incident Board
                </button>
              </div>
            </AuthoritySurface>
          )}
        </div>
      </div>

      {/* Prototype Citizen SOS Intake Modal */}
      {sosModalOpen && (
        <div className="fixed inset-0 z-[1850] flex items-center justify-center bg-[#172B3D]/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-[14px] border border-[#D5E0E8] bg-white shadow-[0_24px_56px_rgba(23,43,61,0.18)] overflow-hidden">
            <PanelHeader
              title="Log Prototype SOS Request"
              accentColor="#D45C61"
              rightSlot={
                <button
                  type="button"
                  onClick={() => setSosModalOpen(false)}
                  aria-label="Close SOS modal"
                  className="rounded-[6px] p-1 text-[#8293A3] hover:bg-[#EAF0F5] hover:text-[#172B3D]"
                >
                  <X className="h-4 w-4" />
                </button>
              }
            />
            <form onSubmit={handleCitizenSosSubmit} className="p-4 space-y-3 text-[12px]">
              <div className="flex items-center justify-between gap-2 rounded-[8px] border border-[#D5E0E8] bg-[#F1F5F8] p-2.5">
                <button
                  type="button"
                  onClick={requestBrowserLocation}
                  className="aegis-btn-secondary flex items-center gap-1.5 px-2.5 py-1 text-[11px]"
                >
                  <MapPin className="h-3.5 w-3.5 text-[#168A96]" />
                  <span>Use My GPS</span>
                </button>
                {gpsStatus && <span className="font-mono-tabular text-[11px] font-semibold text-[#329779]">{gpsStatus}</span>}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="aegis-label">Caller / Group</label>
                  <input
                    type="text"
                    required
                    value={callerLabel}
                    onChange={(e) => setCallerLabel(e.target.value)}
                    className="mt-1 h-9 w-full rounded-[8px] border border-[#D5E0E8] bg-white px-2.5 text-[#172B3D] focus:border-[#168A96] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="aegis-label">People Count</label>
                  <input
                    type="number"
                    min={1}
                    value={peopleCount}
                    onChange={(e) => setPeopleCount(e.target.value)}
                    className="mt-1 h-9 w-full rounded-[8px] border border-[#D5E0E8] bg-white px-2.5 font-mono-tabular text-[#172B3D] focus:border-[#168A96] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="aegis-label">Hazard</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as DisasterCategory)}
                    className="mt-1 h-9 w-full rounded-[8px] border border-[#D5E0E8] bg-white px-2 text-[#172B3D] focus:border-[#168A96] focus:outline-none"
                  >
                    {DISASTER_CATEGORY_LIST.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="aegis-label">Severity</label>
                  <select
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value as SeverityLevel)}
                    className="mt-1 h-9 w-full rounded-[8px] border border-[#D5E0E8] bg-white px-2 text-[#172B3D] focus:border-[#168A96] focus:outline-none"
                  >
                    <option value="CRITICAL">CRITICAL</option>
                    <option value="HIGH">HIGH</option>
                    <option value="MODERATE">MODERATE</option>
                  </select>
                </div>
                <div>
                  <label className="aegis-label">Latitude</label>
                  <input
                    type="text"
                    required
                    value={lat}
                    onChange={(e) => setLat(e.target.value)}
                    className="mt-1 h-9 w-full rounded-[8px] border border-[#D5E0E8] bg-white px-2.5 font-mono-tabular text-[#172B3D] focus:border-[#168A96] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="aegis-label">Longitude</label>
                  <input
                    type="text"
                    required
                    value={lon}
                    onChange={(e) => setLon(e.target.value)}
                    className="mt-1 h-9 w-full rounded-[8px] border border-[#D5E0E8] bg-white px-2.5 font-mono-tabular text-[#172B3D] focus:border-[#168A96] focus:outline-none"
                  />
                </div>
                <div className="col-span-2">
                  <label className="aegis-label">Location Name</label>
                  <input
                    type="text"
                    required
                    value={locationName}
                    onChange={(e) => setLocationName(e.target.value)}
                    className="mt-1 h-9 w-full rounded-[8px] border border-[#D5E0E8] bg-white px-2.5 text-[#172B3D] focus:border-[#168A96] focus:outline-none"
                  />
                </div>
                <div className="col-span-2">
                  <label className="aegis-label">Description</label>
                  <textarea
                    rows={2}
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="mt-1 w-full rounded-[8px] border border-[#D5E0E8] bg-white p-2.5 text-[#172B3D] focus:border-[#168A96] focus:outline-none"
                  />
                </div>
              </div>

              {submitReceipt && (
                <div className="rounded-[8px] border border-[#EED6AA] bg-[#FBF3E5] p-2.5 text-[11px] text-[#172B3D]">
                  {submitReceipt}
                </div>
              )}

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSosModalOpen(false)}
                  className="aegis-btn-secondary px-3.5 py-2 text-[12px]"
                >
                  Close
                </button>
                <button type="submit" className="aegis-btn-primary px-3.5 py-2 text-[12px]">
                  <Radio className="mr-1 inline h-3.5 w-3.5" />
                  Submit Demo SOS
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingAction)}
        title="Confirm SOS Workflow Update"
        description={
          pendingAction
            ? `Transition ${pendingAction.id} to ${pendingAction.nextStatus}${
                pendingAction.teamId ? ` and link team ${pendingAction.teamId}` : ''
              }?`
            : ''
        }
        confirmLabel="Confirm Update"
        onConfirm={() => {
          if (pendingAction) {
            updateSosStatus(pendingAction.id, pendingAction.nextStatus, pendingAction.teamId);
            setPendingAction(null);
          }
        }}
        onCancel={() => setPendingAction(null)}
      />
    </div>
  );
};
