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
    <div className="mx-auto flex max-w-[1600px] flex-col gap-5 bg-[#F1F5F8] p-5 text-[#172B3D] sm:p-6">
      <AuthorityPageHeader
        eyebrow="FIELD FORCE DISPATCH"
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
              className="h-9 rounded-[8px] border border-[#D5E0E8] bg-white px-3 text-[12px] text-[#172B3D] placeholder-[#8293A3] focus:border-[#168A96] focus:outline-none"
            />
            <select
              aria-label="Filter team availability"
              value={availFilter}
              onChange={(e) => setAvailFilter(e.target.value as 'ALL' | RescueTeam['availability'])}
              className="h-9 rounded-[8px] border border-[#D5E0E8] bg-white px-3 text-[12px] text-[#172B3D] focus:border-[#168A96] focus:outline-none"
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
            <PanelHeader title="Team Directory" count={visibleTeams.length} accentColor="#329779" />
            <div className="flex-1 divide-y divide-[#E4EBF1] overflow-y-auto">
              {visibleTeams.map((team) => (
                <button
                  key={team.id}
                  type="button"
                  onClick={() => setSelectedId(team.id)}
                  className={cn(
                    'w-full p-3.5 text-left transition-colors hover:bg-[#F1F5F8]',
                    selectedTeam?.id === team.id && 'bg-[#E8F3F4]/70 border-l-2 border-l-[#168A96]'
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono-tabular text-[12px] font-semibold text-[#168A96]">
                      {team.callsign}
                    </span>
                    <span
                      className={cn(
                        'rounded-[6px] border px-1.5 py-0.5 font-mono-tabular text-[10px] font-semibold',
                        team.availability === 'AVAILABLE' && 'border-[#BCE2D3] bg-[#E8F4EF] text-[#329779]',
                        team.availability === 'DEPLOYED' && 'border-[#C1D8EE] bg-[#EAF2FA] text-[#3678B8]',
                        team.availability === 'STANDBY' && 'border-[#EED6AA] bg-[#FBF3E5] text-[#D69A3B]'
                      )}
                    >
                      {team.availability}
                    </span>
                  </div>
                  <div className="mt-1 text-[12px] font-semibold text-[#172B3D]">{team.specialization}</div>
                  <div className="mt-1 flex items-center justify-between text-[11px] text-[#63778A]">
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
                accentColor="#329779"
                rightSlot={<DataClassBadge dataClass={selectedTeam.dataClass} />}
              />
              <div className="flex-1 overflow-y-auto p-4 space-y-4 text-[13px]">
                <div className="flex items-center justify-between">
                  <RegionCodeChip code={selectedTeam.regionCode} name={selectedTeam.baseLocation} />
                  <span className="font-mono-tabular text-[11px] font-semibold text-[#3678B8]">
                    {selectedTeam.agency}
                  </span>
                </div>

                <div className="rounded-[12px] border border-[#D5E0E8] bg-[#F1F5F8] p-3.5 font-mono-tabular text-[11px] space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-[#8293A3]">Team ID</span>
                    <span className="font-semibold text-[#172B3D]">{selectedTeam.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#8293A3]">Telemetry Status</span>
                    <span className={selectedTeam.lastKnownPosition.trackingAvailable ? 'font-semibold text-[#329779]' : 'font-semibold text-[#D69A3B]'}>
                      {selectedTeam.lastKnownPosition.trackingAvailable ? 'LAST KNOWN POSITION' : 'NO LIVE TRACKING'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#8293A3]">Coordinates</span>
                    <span className="font-semibold text-[#3678B8]">
                      {formatCoords(selectedTeam.lastKnownPosition.lat, selectedTeam.lastKnownPosition.lon)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#8293A3]">Last Check-In</span>
                    <span className="text-[#172B3D]">
                      {selectedTeam.lastKnownPosition.timestamp
                        ? formatTimestampCompact(selectedTeam.lastKnownPosition.timestamp)
                        : 'Unavailable'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#8293A3]">Current Assignment</span>
                    <span className="font-semibold text-[#168A96]">{selectedTeam.currentAssignmentId || 'None'}</span>
                  </div>
                </div>

                {/* Equipment */}
                <div>
                  <div className="aegis-label mb-1.5">Staged Equipment</div>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedTeam.equipment.map((eq) => (
                      <span
                        key={eq}
                        className="rounded-[6px] border border-[#D5E0E8] bg-[#EAF0F5] px-2.5 py-1 text-[11px] font-medium text-[#172B3D]"
                      >
                        {eq}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Authority Availability & Assignment Controls */}
                <div className="rounded-[12px] border border-[#D5E0E8] bg-[#F1F5F8] p-3.5 space-y-3">
                  <div className="aegis-label">Assignment &amp; Readiness Controls</div>
                  {isAuthority ? (
                    <>
                      <div className="flex gap-2">
                        <select
                          aria-label="Assign incident to team"
                          value={assignIncidentId}
                          onChange={(e) => setAssignIncidentId(e.target.value)}
                          className="h-9 flex-1 rounded-[8px] border border-[#D5E0E8] bg-white px-2 text-[12px] text-[#172B3D] focus:border-[#168A96] focus:outline-none"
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
                              'flex-1 rounded-[8px] border py-1.5 font-mono-tabular text-[10px] font-semibold transition-colors',
                              selectedTeam.availability === av
                                ? 'border-[#BCE2D3] bg-[#E8F4EF] text-[#329779]'
                                : 'border-[#D5E0E8] bg-white text-[#63778A] hover:border-[#168A96] hover:text-[#172B3D]'
                            )}
                          >
                            {av}
                          </button>
                        ))}
                      </div>
                    </>
                  ) : (
                    <div className="flex items-center gap-2 text-[11px] text-[#D69A3B]">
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
                <p className="flex items-center gap-1.5 text-[11px] text-[#8293A3]">
                  <Radio className="h-3.5 w-3.5 text-[#D69A3B]" />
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
