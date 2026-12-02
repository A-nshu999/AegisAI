import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navigation, Radio, ShieldAlert } from 'lucide-react';
import { useAegis } from '@/context/AegisContext';
import { canPerformAuthorityAction } from '@/services/functionalTests';
import { AuthorityPageHeader, AuthoritySurface } from '@/components/authority/AuthorityPrimitives';
import { IndiaDisasterMap } from '@/components/map/IndiaDisasterMap';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import {
  DataClassBadge,
  EmptyRegionState,
  PanelHeader,
  RegionCodeChip,
} from '@/components/ui/InstrumentPrimitives';
import type { RescueTeam } from '@/types/aegis';
import { cn, formatCoords, formatTimestampCompact } from '@/lib/utils';

export const RescueTeamsPage: React.FC = () => {
  const {
    region,
    rescueTeams,
    incidents,
    filteredEvents,
    userRole,
    updateTeamAvailability,
    resetToAllIndia,
  } = useAegis();
  const navigate = useNavigate();

  const [selectedId, setSelectedId] = useState<string | null>(rescueTeams[0]?.id ?? null);
  const [availFilter, setAvailFilter] = useState<'ALL' | RescueTeam['availability']>('ALL');
  const [search, setSearch] = useState('');
  const [assignIncidentId, setAssignIncidentId] = useState<string>(incidents[0]?.id ?? '');
  const [pendingUpdate, setPendingUpdate] = useState<{
    teamId: string;
    availability: RescueTeam['availability'];
    assignmentId?: string;
  } | null>(null);

  const visibleTeams = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rescueTeams.filter((t) => {
      if (availFilter !== 'ALL' && t.availability !== availFilter) return false;
      if (q) {
        const hay = `${t.id} ${t.callsign} ${t.specialization} ${t.baseLocation}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [rescueTeams, availFilter, search]);

  const selectedTeam = useMemo(
    () => visibleTeams.find((t) => t.id === selectedId) ?? visibleTeams[0] ?? null,
    [visibleTeams, selectedId]
  );

  const isAuthority = canPerformAuthorityAction(userRole);

  return (
    <div className="mx-auto flex max-w-[1600px] flex-col gap-4 p-5 sm:p-6">
      <AuthorityPageHeader
        title="Rescue Teams Operations"
        subtitle="3-column unit directory, staging locations & assignment workflow · No fabricated live telemetry"
        regionCode={region.code}
        regionName={region.name}
        badges={<DataClassBadge dataClass="DEMO" />}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter callsign or specialization..."
              className="h-9 rounded-lg border border-[#293B52] bg-[#17243A] px-3 text-[12px] text-[#F8FAFC] placeholder-[#7C8BA1]"
            />
            <select
              aria-label="Filter team availability"
              value={availFilter}
              onChange={(e) => setAvailFilter(e.target.value as 'ALL' | RescueTeam['availability'])}
              className="h-9 rounded-lg border border-[#293B52] bg-[#17243A] px-3 text-[12px] text-[#F8FAFC]"
            >
              <option value="ALL">All Readiness ({rescueTeams.length})</option>
              <option value="AVAILABLE">AVAILABLE</option>
              <option value="DEPLOYED">DEPLOYED</option>
              <option value="STANDBY">STANDBY</option>
            </select>
          </div>
        }
      />

      {visibleTeams.length === 0 ? (
        <EmptyRegionState regionName={region.name} regionCode={region.code} onReset={resetToAllIndia} />
      ) : (
        /* 3-Column Operations Workspace: LEFT Directory | CENTER Map | RIGHT Details */
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* LEFT: Team Directory */}
          <AuthoritySurface className="flex h-[560px] flex-col overflow-hidden lg:col-span-3">
            <PanelHeader title="Team Directory" count={visibleTeams.length} />
            <div className="flex-1 divide-y divide-[#293B52] overflow-y-auto">
              {visibleTeams.map((team) => (
                <button
                  key={team.id}
                  type="button"
                  onClick={() => setSelectedId(team.id)}
                  className={cn(
                    'w-full p-3.5 text-left transition-colors hover:bg-[#20324A]/65',
                    selectedTeam?.id === team.id && 'bg-[#20324A]'
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono-tabular text-[12px] font-semibold text-[#38BDF8]">
                      {team.callsign}
                    </span>
                    <span
                      className={cn(
                        'rounded-md border px-1.5 py-0.5 font-mono-tabular text-[10px] font-semibold',
                        team.availability === 'AVAILABLE' && 'border-[#22C55E]/40 bg-[#22C55E]/15 text-[#22C55E]',
                        team.availability === 'DEPLOYED' && 'border-[#38BDF8]/40 bg-[#38BDF8]/15 text-[#38BDF8]',
                        team.availability === 'STANDBY' && 'border-[#F59E0B]/40 bg-[#F59E0B]/15 text-[#FBBF24]'
                      )}
                    >
                      {team.availability}
                    </span>
                  </div>
                  <div className="mt-1 text-[12px] font-medium text-[#F8FAFC]">{team.specialization}</div>
                  <div className="mt-1 flex items-center justify-between text-[11px] text-[#A7B4C7]">
                    <span>{team.agency} ({team.regionCode})</span>
                    <span>
                      {team.lastKnownPosition.trackingAvailable ? 'Check-in OK' : 'NO TRACKING'}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </AuthoritySurface>

          {/* CENTER: Live Team Locations Map */}
          <div className="h-[560px] lg:col-span-5">
            <IndiaDisasterMap
              region={region}
              events={filteredEvents}
              rescueTeams={visibleTeams}
              onResetRegion={resetToAllIndia}
              heightClass="h-full"
            />
          </div>

          {/* RIGHT: Selected Team Operations Panel */}
          {selectedTeam && (
            <AuthoritySurface className="flex h-[560px] flex-col overflow-hidden lg:col-span-4">
              <PanelHeader
                title={selectedTeam.callsign}
                rightSlot={<DataClassBadge dataClass={selectedTeam.dataClass} />}
              />
              <div className="flex-1 overflow-y-auto p-4 space-y-4 text-[13px]">
                <div className="flex items-center justify-between">
                  <RegionCodeChip code={selectedTeam.regionCode} name={selectedTeam.baseLocation} />
                  <span className="font-mono-tabular text-[11px] text-[#38BDF8]">
                    {selectedTeam.agency}
                  </span>
                </div>

                <div className="rounded-xl border border-[#293B52] bg-[#111C2E] p-3.5 font-mono-tabular text-[11px] space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-[#7C8BA1]">Team ID</span>
                    <span className="text-[#F8FAFC]">{selectedTeam.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#7C8BA1]">Telemetry Status</span>
                    <span className={selectedTeam.lastKnownPosition.trackingAvailable ? 'text-[#2DD4BF]' : 'text-[#FBBF24]'}>
                      {selectedTeam.lastKnownPosition.trackingAvailable ? 'LAST KNOWN POSITION' : 'NO LIVE TRACKING'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#7C8BA1]">Coordinates</span>
                    <span className="text-[#38BDF8]">
                      {formatCoords(selectedTeam.lastKnownPosition.lat, selectedTeam.lastKnownPosition.lon)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#7C8BA1]">Last Check-In</span>
                    <span className="text-[#F8FAFC]">
                      {selectedTeam.lastKnownPosition.timestamp
                        ? formatTimestampCompact(selectedTeam.lastKnownPosition.timestamp)
                        : 'Unavailable'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#7C8BA1]">Current Assignment</span>
                    <span className="text-[#2DD4BF]">{selectedTeam.currentAssignmentId || 'None'}</span>
                  </div>
                </div>

                {/* Equipment */}
                <div>
                  <div className="aegis-label mb-1.5">Staged Equipment</div>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedTeam.equipment.map((eq) => (
                      <span
                        key={eq}
                        className="rounded-md border border-[#293B52] bg-[#111C2E] px-2.5 py-1 text-[11px] text-[#F8FAFC]"
                      >
                        {eq}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Authority Availability & Assignment Controls */}
                <div className="rounded-xl border border-[#293B52] bg-[#111C2E] p-3.5 space-y-3">
                  <div className="aegis-label">Assignment &amp; Readiness Controls</div>
                  {isAuthority ? (
                    <>
                      <div className="flex gap-2">
                        <select
                          aria-label="Assign incident to team"
                          value={assignIncidentId}
                          onChange={(e) => setAssignIncidentId(e.target.value)}
                          className="h-9 flex-1 rounded-lg border border-[#293B52] bg-[#0B1220] px-2 text-[12px] text-[#F8FAFC]"
                        >
                          {incidents.map((inc) => (
                            <option key={inc.id} value={inc.id}>
                              {inc.id} · {inc.regionCode}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() =>
                            setPendingUpdate({
                              teamId: selectedTeam.id,
                              availability: 'DEPLOYED',
                              assignmentId: assignIncidentId,
                            })
                          }
                          className="aegis-btn-primary px-3 py-1.5 text-[12px]"
                        >
                          Assign
                        </button>
                      </div>
                      <div className="flex gap-1.5">
                        {(['AVAILABLE', 'DEPLOYED', 'STANDBY'] as const).map((av) => (
                          <button
                            key={av}
                            type="button"
                            disabled={selectedTeam.availability === av}
                            onClick={() =>
                              setPendingUpdate({ teamId: selectedTeam.id, availability: av })
                            }
                            className={cn(
                              'flex-1 rounded-lg border py-1.5 font-mono-tabular text-[10px]',
                              selectedTeam.availability === av
                                ? 'border-[#2DD4BF]/50 bg-[#2DD4BF]/15 text-[#2DD4BF]'
                                : 'border-[#293B52] bg-[#17243A] text-[#A7B4C7] hover:border-[#38BDF8]'
                            )}
                          >
                            {av}
                          </button>
                        ))}
                      </div>
                    </>
                  ) : (
                    <div className="flex items-center gap-2 text-[11px] text-[#F59E0B]">
                      <ShieldAlert className="h-4 w-4 shrink-0" />
                      <span>Authority role required for unit assignment.</span>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => navigate(`/routes?mode=RESCUE&team=${selectedTeam.id}`)}
                  className="aegis-btn-primary flex w-full items-center justify-center gap-1.5 py-2.5 text-[12px]"
                >
                  <Navigation className="h-3.5 w-3.5" />
                  <span>Compute Route To Incident</span>
                </button>
                <p className="flex items-center gap-1.5 text-[11px] text-[#7C8BA1]">
                  <Radio className="h-3.5 w-3.5 text-[#F59E0B]" />
                  <span>Staging coordinates used; live vehicle GPS is not simulated.</span>
                </p>
              </div>
            </AuthoritySurface>
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingUpdate)}
        title="Confirm Rescue Team Update"
        description={
          pendingUpdate
            ? `Set ${pendingUpdate.teamId} availability to ${pendingUpdate.availability}${
                pendingUpdate.assignmentId ? ` and assign ${pendingUpdate.assignmentId}` : ''
              }?`
            : ''
        }
        confirmLabel="Confirm Update"
        onConfirm={() => {
          if (pendingUpdate) {
            updateTeamAvailability(
              pendingUpdate.teamId,
              pendingUpdate.availability,
              pendingUpdate.assignmentId
            );
            setPendingUpdate(null);
          }
        }}
        onCancel={() => setPendingUpdate(null)}
      />
    </div>
  );
};
