import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, CloudRain, Map as MapIcon, Radio } from 'lucide-react';
import { DISASTER_STYLES } from '@/config/disasterStyles';
import { useAegis } from '@/context/AegisContext';
import { AuthorityPageHeader, AuthoritySurface } from '@/components/authority/AuthorityPrimitives';
import { IndiaDisasterMap } from '@/components/map/IndiaDisasterMap';
import { KpiInstrumentStrip } from '@/components/ops/KpiInstrumentStrip';
import {
  DataClassBadge,
  PanelHeader,
  RegionCodeChip,
  SeverityTag,
} from '@/components/ui/InstrumentPrimitives';
import { cn, formatTimestampCompact } from '@/lib/utils';

export const CommandCenterPage: React.FC = () => {
  const {
    region,
    resetToAllIndia,
    filteredEvents,
    alerts,
    incidents,
    sosRequests,
    facilities,
    rescueTeams,
    resources,
    riskZones,
    weather,
    lastSyncIso,
    connectors,
    selectedEventId,
    setSelectedEventId,
  } = useAegis();

  const navigate = useNavigate();
  const [registerTab, setRegisterTab] = useState<'INCIDENTS' | 'SOS'>('INCIDENTS');
  const [severityFilter, setSeverityFilter] = useState<'ALL' | 'CRITICAL' | 'HIGH'>('ALL');

  const selectedEvent = useMemo(
    () => filteredEvents.find((e) => e.id === selectedEventId) ?? filteredEvents[0] ?? null,
    [filteredEvents, selectedEventId]
  );

  const liveCount = connectors.filter((c) => c.status === 'LIVE_CONNECTED').length;
  const criticalShortages = resources.filter((r) => r.required > r.available).length;
  const openSosCount = sosRequests.filter((s) => s.status !== 'RESOLVED').length;

  const filteredIncidents = useMemo(
    () =>
      incidents.filter(
        (i) => severityFilter === 'ALL' || i.severity === severityFilter
      ),
    [incidents, severityFilter]
  );

  const filteredSos = useMemo(
    () =>
      sosRequests.filter(
        (s) => severityFilter === 'ALL' || s.severity === severityFilter
      ),
    [sosRequests, severityFilter]
  );

  const recentActivity = useMemo(
    () =>
      incidents
        .flatMap((inc) =>
          inc.timeline.map((t, i) => ({
            id: `${inc.id}-${i}`,
            incId: inc.id,
            regionCode: inc.regionCode,
            status: inc.status,
            actor: t.actor,
            action: t.action,
            timestamp: t.timestamp,
          }))
        )
        .sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp))
        .slice(0, 5),
    [incidents]
  );

  return (
    <div className="mx-auto flex max-w-[1600px] flex-col gap-5 p-5 sm:p-6">
      {/* Executive Operational Briefing Header */}
      <AuthorityPageHeader
        eyebrow="EXECUTIVE OPERATIONS"
        title="Command Centre Overview"
        subtitle={`National and regional disaster intelligence and response coordination · ${liveCount}/${connectors.length} connectors live · Sync ${formatTimestampCompact(lastSyncIso)}`}
        regionCode={region.code}
        regionName={region.name}
        badges={
          weather && !weather.error ? (
            <span className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#D5E0E8] bg-white px-2.5 py-1 text-[11px] font-medium text-[#172B3D] shadow-[0_1px_2px_rgba(23,43,61,0.04)]">
              <CloudRain className="h-3.5 w-3.5 text-[#168A96]" />
              <span>
                {weather.temperatureC !== null ? `${weather.temperatureC.toFixed(1)}°C` : '—'} ·{' '}
                {weather.conditionLabel}
              </span>
            </span>
          ) : undefined
        }
        actions={
          <>
            <button
              type="button"
              onClick={() => navigate('/map')}
              className="aegis-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px]"
            >
              <MapIcon className="h-3.5 w-3.5 text-[#3678B8]" />
              <span>Open GIS Workspace</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/sos')}
              className="aegis-btn-danger inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px]"
            >
              <Radio className="h-3.5 w-3.5" />
              <span>SOS Inbox ({openSosCount})</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/reports')}
              className="aegis-btn-primary px-3.5 py-1.5 text-[12px]"
            >
              Situation Reports
            </button>
          </>
        }
      />

      {/* Unified KPI Summary */}
      <KpiInstrumentStrip />

      {/* Main Operations Layer: Prominent Incident/SOS Register (7 cols) + Spatial Context Feed (5 cols) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Operational Incident & SOS Register */}
        <AuthoritySurface className="flex h-[420px] flex-col overflow-hidden lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4EBF1] bg-white px-4 py-2.5">
            <div className="flex items-center gap-1 rounded-[8px] border border-[#D5E0E8] bg-[#EAF0F5] p-0.5">
              <button
                type="button"
                onClick={() => setRegisterTab('INCIDENTS')}
                className={cn(
                  'rounded-[6px] px-3 py-1 text-[11.5px] font-semibold transition-colors',
                  registerTab === 'INCIDENTS'
                    ? 'bg-[#168A96] text-white shadow-xs'
                    : 'text-[#63778A] hover:text-[#172B3D]'
                )}
              >
                Incident Register ({incidents.length})
              </button>
              <button
                type="button"
                onClick={() => setRegisterTab('SOS')}
                className={cn(
                  'rounded-[6px] px-3 py-1 text-[11.5px] font-semibold transition-colors',
                  registerTab === 'SOS'
                    ? 'bg-[#168A96] text-white shadow-xs'
                    : 'text-[#63778A] hover:text-[#172B3D]'
                )}
              >
                SOS Dispatch ({sosRequests.length})
              </button>
            </div>

            <div className="flex items-center gap-2">
              <div className="hidden sm:flex items-center gap-1 font-mono-tabular text-[10px]">
                {(['ALL', 'CRITICAL', 'HIGH'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setSeverityFilter(lvl)}
                    className={cn(
                      'rounded-[6px] px-2 py-0.5 font-semibold transition-colors',
                      severityFilter === lvl
                        ? 'bg-[#E8F3F4] text-[#168A96]'
                        : 'text-[#63778A] hover:bg-[#EAF0F5] hover:text-[#172B3D]'
                    )}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
              <DataClassBadge dataClass="DEMO" />
            </div>
          </div>

          {/* Structured Column Labels */}
          <div className="hidden sm:grid grid-cols-12 gap-2 border-b border-[#D5E0E8] bg-[#EAF0F5] px-4 py-2 font-mono-tabular text-[10px] font-semibold uppercase tracking-[0.07em] text-[#172B3D]">
            <div className="col-span-2">Ref ID</div>
            <div className="col-span-4">Location &amp; Summary</div>
            <div className="col-span-2">Category</div>
            <div className="col-span-2">Verification</div>
            <div className="col-span-2 text-right">Severity / Time</div>
          </div>

          {/* Register Rows */}
          <div className="flex-1 divide-y divide-[#E4EBF1] overflow-y-auto bg-white">
            {registerTab === 'INCIDENTS' ? (
              filteredIncidents.map((inc) => {
                const catStyle = DISASTER_STYLES[inc.category];
                const isVerified = inc.verificationStatus === 'VERIFIED';
                return (
                  <button
                    key={inc.id}
                    type="button"
                    onClick={() => navigate('/incidents')}
                    className="grid w-full grid-cols-1 items-center gap-2 px-4 py-2.5 text-left transition-colors hover:bg-[#F1F5F8] sm:grid-cols-12"
                  >
                    <div className="sm:col-span-2 flex items-center gap-1.5">
                      <span className="font-mono-tabular text-[11px] font-semibold text-[#168A96]">
                        {inc.id}
                      </span>
                    </div>
                    <div className="sm:col-span-4 min-w-0">
                      <div className="truncate text-[12.5px] font-semibold text-[#172B3D]">
                        {inc.title}
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[#63778A]">
                        <RegionCodeChip code={inc.regionCode} />
                        <span className="truncate">{inc.locationName}</span>
                      </div>
                    </div>
                    <div className="sm:col-span-2 flex items-center gap-1.5 text-[11px] text-[#63778A]">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: catStyle?.color || '#3678B8' }}
                      />
                      <span className="truncate font-mono-tabular text-[10.5px] font-medium text-[#172B3D]">
                        {catStyle?.shortLabel || inc.category.toUpperCase()}
                      </span>
                    </div>
                    <div className="sm:col-span-2 text-[11px]">
                      <div
                        className={cn(
                          'font-mono-tabular text-[10.5px] font-semibold',
                          isVerified ? 'text-[#329779]' : 'text-[#D69A3B]'
                        )}
                      >
                        {inc.verificationStatus}
                      </div>
                      <div className="text-[10px] text-[#8293A3]">
                        {inc.assignedTeamId ? `Unit ${inc.assignedTeamId}` : inc.status}
                      </div>
                    </div>
                    <div className="sm:col-span-2 flex sm:flex-col items-end justify-between gap-1">
                      <SeverityTag severity={inc.severity} compact />
                      <span className="font-mono-tabular text-[10px] text-[#8293A3]">
                        {formatTimestampCompact(inc.reportedAt)}
                      </span>
                    </div>
                  </button>
                );
              })
            ) : (
              filteredSos.map((sos) => {
                const catStyle = DISASTER_STYLES[sos.category];
                return (
                  <button
                    key={sos.id}
                    type="button"
                    onClick={() => navigate('/sos')}
                    className="grid w-full grid-cols-1 items-center gap-2 px-4 py-2.5 text-left transition-colors hover:bg-[#F1F5F8] sm:grid-cols-12"
                  >
                    <div className="sm:col-span-2 flex items-center gap-1.5">
                      <span className="font-mono-tabular text-[11px] font-semibold text-[#D45C61]">
                        {sos.id}
                      </span>
                    </div>
                    <div className="sm:col-span-4 min-w-0">
                      <div className="truncate text-[12.5px] font-semibold text-[#172B3D]">
                        {sos.locationName}
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[#63778A]">
                        <RegionCodeChip code={sos.regionCode} />
                        <span className="truncate">{sos.peopleCount ?? '?'} affected</span>
                      </div>
                    </div>
                    <div className="sm:col-span-2 flex items-center gap-1.5 text-[11px] text-[#63778A]">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: catStyle?.color || '#D45C61' }}
                      />
                      <span className="truncate font-mono-tabular text-[10.5px] font-medium text-[#172B3D]">
                        {catStyle?.shortLabel || sos.category.toUpperCase()}
                      </span>
                    </div>
                    <div className="sm:col-span-2 text-[11px]">
                      <div className="font-mono-tabular text-[10.5px] font-semibold text-[#172B3D]">
                        {sos.status}
                      </div>
                      <div className="text-[10px] text-[#8293A3]">
                        {sos.assignedTeamId ? `Unit ${sos.assignedTeamId}` : 'Awaiting dispatch'}
                      </div>
                    </div>
                    <div className="sm:col-span-2 flex sm:flex-col items-end justify-between gap-1">
                      <SeverityTag severity={sos.severity} compact />
                      <span className="font-mono-tabular text-[10px] text-[#8293A3]">
                        {formatTimestampCompact(sos.reportedAt)}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          <div className="flex items-center justify-between border-t border-[#E4EBF1] bg-[#EAF0F5]/65 px-4 py-2">
            <span className="font-mono-tabular text-[10.5px] text-[#63778A]">
              {registerTab === 'INCIDENTS'
                ? `${filteredIncidents.length} incidents shown`
                : `${filteredSos.length} SOS dispatches shown`}
            </span>
            <button
              type="button"
              onClick={() => navigate(registerTab === 'SOS' ? '/sos' : '/incidents')}
              className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[#168A96] hover:underline"
            >
              <span>Open Full {registerTab === 'SOS' ? 'SOS Priority Inbox' : 'Incident Workflow'}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </AuthoritySurface>

        {/* Spatial Context Feed Map Panel */}
        <AuthoritySurface className="flex h-[420px] flex-col overflow-hidden lg:col-span-5">
          <PanelHeader
            title="Spatial Context Feed"
            count={filteredEvents.length}
            accentColor="#3678B8"
            rightSlot={
              <button
                type="button"
                onClick={() => navigate('/map')}
                className="font-mono-tabular text-[10px] font-semibold text-[#3678B8] hover:underline"
              >
                Expand →
              </button>
            }
          />
          <div className="min-h-0 flex-1 bg-[#EAF0F5]/40 p-2">
            <IndiaDisasterMap
              region={region}
              events={filteredEvents}
              selectedEventId={selectedEvent?.id}
              onSelectEvent={(evt) => setSelectedEventId(evt.id)}
              riskZones={riskZones}
              facilities={facilities}
              rescueTeams={rescueTeams}
              sosRequests={sosRequests}
              onResetRegion={resetToAllIndia}
              heightClass="h-full"
              showLegend={false}
            />
          </div>
        </AuthoritySurface>
      </div>

      {/* Distinct Operational Modules */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* A. State Risk Overview */}
        <AuthoritySurface className="flex flex-col overflow-hidden lg:col-span-7">
          <PanelHeader
            title="State Risk Overview"
            count={riskZones.length}
            accentColor="#D69A3B"
            rightSlot={
              <button
                type="button"
                onClick={() => navigate('/risk')}
                className="font-mono-tabular text-[10px] font-semibold text-[#168A96] hover:underline"
              >
                Full Matrix →
              </button>
            }
          />
          <div className="grid grid-cols-12 gap-2 border-b border-[#D5E0E8] bg-[#EAF0F5] px-4 py-2 font-mono-tabular text-[10px] font-semibold uppercase tracking-[0.07em] text-[#172B3D]">
            <div className="col-span-4">Region / Corridor</div>
            <div className="col-span-3">Hazard Class</div>
            <div className="col-span-3">Assessment Note</div>
            <div className="col-span-2 text-right">Risk Level</div>
          </div>
          <div className="divide-y divide-[#E4EBF1]">
            {riskZones.slice(0, 4).map((rz) => (
              <button
                key={rz.id}
                type="button"
                onClick={() => navigate('/risk')}
                className="grid w-full grid-cols-12 items-center gap-2 px-4 py-2.5 text-left transition-colors hover:bg-[#F1F5F8]"
              >
                <div className="col-span-4 flex items-center gap-2 min-w-0">
                  <RegionCodeChip code={rz.regionCode} />
                  <span className="truncate text-[12px] font-semibold text-[#172B3D]">
                    {rz.district || rz.regionName}
                  </span>
                </div>
                <div className="col-span-3 truncate font-mono-tabular text-[10.5px] font-medium uppercase text-[#63778A]">
                  {rz.hazard}
                </div>
                <div className="col-span-3 truncate text-[11px] text-[#8293A3]">
                  {rz.riskScore !== null ? `Score ${rz.riskScore}/100` : rz.limitations}
                </div>
                <div className="col-span-2 flex justify-end">
                  <SeverityTag severity={rz.riskLevel} compact />
                </div>
              </button>
            ))}
          </div>
        </AuthoritySurface>

        {/* B. Rescue Team Readiness */}
        <AuthoritySurface className="flex flex-col overflow-hidden lg:col-span-5">
          <PanelHeader
            title="Rescue Team Readiness"
            count={rescueTeams.length}
            accentColor="#329779"
            rightSlot={
              <button
                type="button"
                onClick={() => navigate('/teams')}
                className="font-mono-tabular text-[10px] font-semibold text-[#168A96] hover:underline"
              >
                Roster →
              </button>
            }
          />
          <div className="divide-y divide-[#E4EBF1]">
            {rescueTeams.slice(0, 4).map((t) => {
              const isAvail = t.availability === 'AVAILABLE';
              const statusTone = isAvail
                ? 'border-[#BCE2D3] bg-[#E8F4EF] text-[#329779]'
                : t.availability === 'DEPLOYED'
                  ? 'border-[#EED6AA] bg-[#FBF3E5] text-[#D69A3B]'
                  : 'border-[#D5E0E8] bg-[#EAF0F5] text-[#63778A]';

              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => navigate('/teams')}
                  className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors hover:bg-[#F1F5F8]"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-tabular text-[12px] font-semibold text-[#172B3D]">
                        {t.callsign}
                      </span>
                      <RegionCodeChip code={t.regionCode} />
                    </div>
                    <div className="mt-0.5 truncate text-[11px] text-[#63778A]">
                      {t.agency} · {t.specialization}
                    </div>
                  </div>
                  <span
                    className={cn(
                      'shrink-0 rounded-[6px] border px-2 py-0.5 font-mono-tabular text-[10px] font-semibold',
                      statusTone
                    )}
                  >
                    {t.availability}
                  </span>
                </button>
              );
            })}
          </div>
        </AuthoritySurface>

        {/* C. Resource Readiness */}
        <AuthoritySurface className="flex flex-col overflow-hidden lg:col-span-6">
          <PanelHeader
            title="Resource Readiness"
            count={resources.length}
            accentColor="#3678B8"
            rightSlot={
              <span className="font-mono-tabular text-[10px] font-semibold text-[#D45C61]">
                {criticalShortages} Depots in Shortfall
              </span>
            }
          />
          <div className="p-4 space-y-3.5 text-[12px]">
            <div className="flex items-center justify-between rounded-[10px] border border-[#F1C6C8] bg-[#FCEBEC] px-3.5 py-2.5">
              <div>
                <div className="font-mono-tabular text-[10px] font-semibold uppercase tracking-wider text-[#D45C61]">
                  Critical Inventory Deficit
                </div>
                <div className="mt-0.5 font-display text-[19px] font-semibold text-[#172B3D]">
                  {criticalShortages} Depots Below Threshold
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate('/resources')}
                className="aegis-btn-secondary px-3 py-1.5 text-[11.5px]"
              >
                Allocate Stock
              </button>
            </div>

            <div className="space-y-2.5">
              {resources.slice(0, 4).map((r) => {
                const shortage = Math.max(0, r.required - r.available);
                const pct =
                  r.required > 0 ? Math.min(100, Math.round((r.available / r.required) * 100)) : 100;
                return (
                  <div key={r.id} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-[11.5px]">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="truncate font-semibold text-[#172B3D]">{r.label}</span>
                        <span className="font-mono-tabular text-[10px] text-[#8293A3]">
                          {r.regionCode}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 font-mono-tabular text-[10.5px] shrink-0">
                        <span className="text-[#63778A]">
                          {r.available}/{r.required}
                        </span>
                        <span
                          className={
                            shortage > 0 ? 'font-semibold text-[#D69A3B]' : 'font-semibold text-[#329779]'
                          }
                        >
                          {shortage > 0 ? `-${shortage}` : 'OK'}
                        </span>
                      </div>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EAF0F5]">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: shortage > 0 ? '#D69A3B' : '#329779',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </AuthoritySurface>

        {/* D. Recent Operational Activity */}
        <AuthoritySurface className="flex flex-col overflow-hidden lg:col-span-6">
          <PanelHeader
            title="Recent Operational Activity"
            count={recentActivity.length}
            accentColor="#168A96"
          />
          <div className="flex-1 p-4">
            <ol className="relative space-y-3 border-l border-[#D5E0E8] pl-4">
              {recentActivity.map((act) => (
                <li key={act.id} className="relative">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#168A96]"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tabular text-[10.5px]">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[#3678B8]">{act.incId}</span>
                      <RegionCodeChip code={act.regionCode} />
                      <span className="text-[#63778A]">{act.status}</span>
                    </div>
                    <span className="text-[#8293A3]">{formatTimestampCompact(act.timestamp)}</span>
                  </div>
                  <p className="mt-0.5 text-[12px] text-[#63778A] line-clamp-2">{act.action}</p>
                </li>
              ))}
            </ol>

            {alerts[0] && (
              <div className="mt-4 flex items-center justify-between gap-2 rounded-[8px] border border-[#EED6AA] bg-[#FBF3E5] px-3 py-2 text-[11px]">
                <span className="truncate text-[#172B3D]">
                  <strong className="font-mono-tabular text-[#D69A3B] uppercase mr-1.5">
                    Advisory:
                  </strong>
                  {alerts[0].title}
                </span>
                <button
                  type="button"
                  onClick={() => navigate('/events')}
                  className="shrink-0 font-mono-tabular font-semibold text-[#168A96] hover:underline"
                >
                  Inspect →
                </button>
              </div>
            )}
          </div>
        </AuthoritySurface>
      </div>
    </div>
  );
};
