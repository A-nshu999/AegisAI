import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, CloudRain, Radio, ShieldAlert } from 'lucide-react';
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
import { formatTimestampCompact } from '@/lib/utils';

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
  const [rightTab, setRightTab] = useState<'SOS' | 'INCIDENTS'>('SOS');

  const selectedEvent = useMemo(
    () => filteredEvents.find((e) => e.id === selectedEventId) ?? filteredEvents[0] ?? null,
    [filteredEvents, selectedEventId]
  );

  const liveCount = connectors.filter((c) => c.status === 'LIVE_CONNECTED').length;
  const criticalShortages = resources.filter((r) => r.required > r.available).length;

  const recentActivity = useMemo(
    () =>
      incidents
        .flatMap((inc) =>
          inc.timeline.map((t, i) => ({
            id: `${inc.id}-${i}`,
            incId: inc.id,
            regionCode: inc.regionCode,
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
      <AuthorityPageHeader
        title="Executive Operations Command Center"
        subtitle={`National & regional operational overview · ${liveCount}/${connectors.length} connectors live · Updated ${formatTimestampCompact(lastSyncIso)}`}
        regionCode={region.code}
        regionName={region.name}
        badges={
          weather && !weather.error ? (
            <span className="inline-flex items-center gap-1.5 rounded-md border border-[#293B52] bg-[#17243A] px-2.5 py-1 text-[11px] text-[#F8FAFC]">
              <CloudRain className="h-3.5 w-3.5 text-[#38BDF8]" />
              <span>
                {weather.temperatureC !== null ? `${weather.temperatureC.toFixed(1)}°C` : '—'} · {weather.conditionLabel}
              </span>
            </span>
          ) : undefined
        }
        actions={
          <>
            <button
              type="button"
              onClick={() => navigate('/map')}
              className="aegis-btn-secondary px-3.5 py-2 text-[12px]"
            >
              Open GIS Workspace
            </button>
            <button
              type="button"
              onClick={() => navigate('/sos')}
              className="flex items-center gap-1.5 rounded-lg bg-[#EF4444] px-3.5 py-2 text-[12px] font-semibold text-white hover:bg-[#DC2626]"
            >
              <Radio className="h-3.5 w-3.5" />
              <span>SOS Inbox ({sosRequests.filter((s) => s.status !== 'RESOLVED').length})</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/reports')}
              className="aegis-btn-primary px-3.5 py-2 text-[12px]"
            >
              Situation Reports
            </button>
          </>
        }
      />

      {/* Executive KPI Row */}
      <KpiInstrumentStrip />

      {/* Main Operations Grid: Prominent Map (8 cols) + Priority Queue (4 cols) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-8">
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
            heightClass="h-[460px]"
          />
        </div>

        <AuthoritySurface className="flex h-[460px] flex-col overflow-hidden lg:col-span-4">
          <div className="flex items-center justify-between border-b border-[#293B52] px-4 py-2.5">
            <div className="flex items-center gap-1 rounded-lg bg-[#111C2E] p-1">
              <button
                type="button"
                onClick={() => setRightTab('SOS')}
                className={`rounded-md px-3 py-1 text-[12px] font-semibold transition-colors ${
                  rightTab === 'SOS' ? 'bg-[#20324A] text-[#38BDF8]' : 'text-[#A7B4C7] hover:text-[#F8FAFC]'
                }`}
              >
                Active SOS ({sosRequests.length})
              </button>
              <button
                type="button"
                onClick={() => setRightTab('INCIDENTS')}
                className={`rounded-md px-3 py-1 text-[12px] font-semibold transition-colors ${
                  rightTab === 'INCIDENTS' ? 'bg-[#20324A] text-[#38BDF8]' : 'text-[#A7B4C7] hover:text-[#F8FAFC]'
                }`}
              >
                Priority Incidents ({incidents.length})
              </button>
            </div>
            <DataClassBadge dataClass="DEMO" />
          </div>

          <div className="flex-1 divide-y divide-[#293B52] overflow-y-auto">
            {rightTab === 'SOS'
              ? sosRequests.map((sos) => (
                  <button
                    key={sos.id}
                    type="button"
                    onClick={() => navigate('/sos')}
                    className="flex w-full items-start justify-between gap-3 p-3.5 text-left hover:bg-[#20324A]/60 transition-colors"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono-tabular text-[11px] font-semibold text-[#38BDF8]">
                          {sos.id}
                        </span>
                        <RegionCodeChip code={sos.regionCode} />
                      </div>
                      <div className="truncate text-[13px] font-medium text-[#F8FAFC]">
                        {sos.locationName}
                      </div>
                      <div className="text-[11px] text-[#A7B4C7]">
                        {sos.peopleCount ?? '?'} affected · {sos.status} · {formatTimestampCompact(sos.reportedAt)}
                      </div>
                    </div>
                    <SeverityTag severity={sos.severity} compact />
                  </button>
                ))
              : incidents.map((inc) => (
                  <button
                    key={inc.id}
                    type="button"
                    onClick={() => navigate('/incidents')}
                    className="flex w-full items-start justify-between gap-3 p-3.5 text-left hover:bg-[#20324A]/60 transition-colors"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono-tabular text-[11px] font-semibold text-[#38BDF8]">
                          {inc.id}
                        </span>
                        <RegionCodeChip code={inc.regionCode} />
                      </div>
                      <div className="truncate text-[13px] font-medium text-[#F8FAFC]">
                        {inc.title}
                      </div>
                      <div className="text-[11px] text-[#A7B4C7]">
                        {inc.status} · {inc.verificationStatus}
                      </div>
                    </div>
                    <SeverityTag severity={inc.severity} compact />
                  </button>
                ))}
          </div>

          <div className="border-t border-[#293B52] bg-[#111C2E] px-4 py-2.5">
            <button
              type="button"
              onClick={() => navigate(rightTab === 'SOS' ? '/sos' : '/incidents')}
              className="flex w-full items-center justify-between text-[12px] font-semibold text-[#38BDF8] hover:underline"
            >
              <span>Open Full {rightTab === 'SOS' ? 'SOS Priority Inbox' : 'Incident Workflow'}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </AuthoritySurface>
      </div>

      {/* Bottom Operational Summaries: Risk, Teams, Resources & Activity */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
        <AuthoritySurface className="flex flex-col overflow-hidden">
          <PanelHeader title="State Risk Overview" count={riskZones.length} />
          <div className="flex-1 divide-y divide-[#293B52] p-2">
            {riskZones.slice(0, 4).map((rz) => (
              <button
                key={rz.id}
                type="button"
                onClick={() => navigate('/risk')}
                className="flex w-full items-center justify-between rounded-lg p-2.5 text-left hover:bg-[#20324A]"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <RegionCodeChip code={rz.regionCode} />
                  <span className="truncate text-[12px] text-[#F8FAFC]">
                    {rz.district || rz.regionName}
                  </span>
                </div>
                <SeverityTag severity={rz.riskLevel} compact />
              </button>
            ))}
          </div>
        </AuthoritySurface>

        <AuthoritySurface className="flex flex-col overflow-hidden">
          <PanelHeader title="Rescue Team Readiness" count={rescueTeams.length} />
          <div className="flex-1 divide-y divide-[#293B52] p-2">
            {rescueTeams.slice(0, 4).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => navigate('/teams')}
                className="flex w-full items-center justify-between rounded-lg p-2.5 text-left hover:bg-[#20324A]"
              >
                <div className="min-w-0">
                  <div className="font-mono-tabular text-[12px] font-semibold text-[#38BDF8]">
                    {t.callsign}
                  </div>
                  <div className="truncate text-[11px] text-[#A7B4C7]">{t.regionCode} · {t.agency}</div>
                </div>
                <span className="rounded-md border border-[#293B52] bg-[#111C2E] px-2 py-0.5 font-mono-tabular text-[10px] text-[#2DD4BF]">
                  {t.availability}
                </span>
              </button>
            ))}
          </div>
        </AuthoritySurface>

        <AuthoritySurface className="flex flex-col overflow-hidden">
          <PanelHeader title="Resource Readiness" count={resources.length} />
          <div className="p-3.5 space-y-3 text-[12px]">
            <div className="flex items-center justify-between rounded-lg border border-[#293B52] bg-[#111C2E] p-3">
              <div>
                <div className="text-[11px] text-[#A7B4C7]">Critical Depots Shortfall</div>
                <div className="font-display text-[20px] font-bold text-[#EF4444]">
                  {criticalShortages} Depots
                </div>
              </div>
              <ShieldAlert className="h-5 w-5 text-[#EF4444]" />
            </div>
            {resources.slice(0, 2).map((r) => {
              const shortage = Math.max(0, r.required - r.available);
              return (
                <div key={r.id} className="flex items-center justify-between text-[12px]">
                  <span className="truncate text-[#F8FAFC]">{r.label}</span>
                  <span className="font-mono-tabular text-[11px] text-[#F97316]">
                    {shortage > 0 ? `-${shortage}` : 'OK'}
                  </span>
                </div>
              );
            })}
            <button
              type="button"
              onClick={() => navigate('/resources')}
              className="text-[12px] font-semibold text-[#38BDF8] hover:underline"
            >
              Review Logistics Inventory →
            </button>
          </div>
        </AuthoritySurface>

        <AuthoritySurface className="flex flex-col overflow-hidden">
          <PanelHeader title="Recent Operational Activity" count={recentActivity.length} />
          <div className="flex-1 divide-y divide-[#293B52] p-2">
            {recentActivity.map((act) => (
              <div key={act.id} className="p-2.5 text-[11px]">
                <div className="flex justify-between font-mono-tabular text-[10px] text-[#38BDF8]">
                  <span>{act.incId} ({act.regionCode})</span>
                  <span className="text-[#7C8BA1]">{formatTimestampCompact(act.timestamp)}</span>
                </div>
                <div className="mt-0.5 text-[#A7B4C7] line-clamp-2">{act.action}</div>
              </div>
            ))}
            {alerts[0] && (
              <div className="p-2.5 text-[11px] text-[#7C8BA1]">
                Latest Alert: <span className="text-[#F8FAFC]">{alerts[0].title}</span>
              </div>
            )}
          </div>
        </AuthoritySurface>
      </div>
    </div>
  );
};
