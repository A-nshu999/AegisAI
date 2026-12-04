import React, { useMemo, useState } from 'react';
import { Bot, Clock } from 'lucide-react';
import { useAegis } from '@/context/AegisContext';
import { AuthorityPageHeader, AuthoritySurface } from '@/components/authority/AuthorityPrimitives';
import { DataClassBadge, PanelHeader } from '@/components/ui/InstrumentPrimitives';
import type { AgentNodeInfo } from '@/types/aegis';
import { cn, formatTimestampCompact } from '@/lib/utils';

export const AiAgentsPage: React.FC = () => {
  const { agents } = useAegis();
  const [selectedId, setSelectedId] = useState<string>(agents[0]?.id ?? 'monitoring');

  const selectedAgent = useMemo(
    () => agents.find((a) => a.id === selectedId) ?? agents[0],
    [agents, selectedId]
  );

  const statusMeta = (status: AgentNodeInfo['status']) => {
    switch (status) {
      case 'COMPLETED':
        return { color: '#329779', bg: '#E8F4EF', border: '#BCE2D3', label: 'COMPLETED' };
      case 'RUNNING':
        return { color: '#7771B9', bg: '#F0EFF9', border: '#D5D2EE', label: 'RUNNING' };
      case 'DEGRADED':
        return { color: '#D69A3B', bg: '#FBF3E5', border: '#EED6AA', label: 'DEGRADED' };
      case 'ERROR':
        return { color: '#D45C61', bg: '#FCEBEC', border: '#F1C6C8', label: 'ERROR' };
      default:
        return { color: '#63778A', bg: '#EAF0F5', border: '#D5E0E8', label: 'IDLE' };
    }
  };

  const timelineEvents = useMemo(
    () =>
      agents
        .flatMap((ag) =>
          ag.executionHistory.map((h) => ({
            agentId: ag.id,
            agentName: ag.name,
            ...h,
          }))
        )
        .sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp)),
    [agents]
  );

  return (
    <div className="mx-auto flex max-w-[1600px] flex-col gap-5 bg-[#F1F5F8] p-5 text-[#172B3D] sm:p-6">
      <AuthorityPageHeader
        eyebrow="AI & INTELLIGENCE ORCHESTRATION"
        title="AI Agents Monitoring Workspace"
        subtitle="11 specialized disaster-intelligence agents · Status reflects actual execution state (idle agents never shown running)"
        badges={<DataClassBadge dataClass="DEMO" />}
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* LEFT: 11-Agent Directory */}
        <AuthoritySurface className="flex h-[540px] flex-col overflow-hidden lg:col-span-4">
          <PanelHeader title="Agent Directory" count={agents.length} accentColor="#7771B9" />
          <div className="flex-1 divide-y divide-[#E4EBF1] overflow-y-auto">
            {agents.map((ag) => {
              const st = statusMeta(ag.status);
              const selected = selectedAgent.id === ag.id;
              return (
                <button
                  key={ag.id}
                  type="button"
                  onClick={() => setSelectedId(ag.id)}
                  className={cn(
                    'flex w-full items-center justify-between gap-3 p-3.5 text-left transition-colors hover:bg-[#F1F5F8]',
                    selected && 'bg-[#F0EFF9]/70 border-l-2 border-l-[#7771B9]'
                  )}
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span
                      className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: st.color }}
                    />
                    <div className="min-w-0">
                      <div className="font-semibold text-[#172B3D] text-[13px]">{ag.name}</div>
                      <div className="mt-0.5 truncate text-[11px] text-[#63778A]">{ag.recentTask}</div>
                    </div>
                  </div>
                  <div className="shrink-0 text-right font-mono-tabular text-[10px]">
                    <div className="font-semibold" style={{ color: st.color }}>{st.label}</div>
                    <div className="text-[#8293A3]">
                      {ag.durationMs !== null ? `${ag.durationMs}ms` : '—'}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </AuthoritySurface>

        {/* MAIN: Selected Agent Details */}
        <AuthoritySurface className="flex h-[540px] flex-col overflow-hidden lg:col-span-8">
          <PanelHeader
            title={selectedAgent.name}
            accentColor="#7771B9"
            rightSlot={
              <span
                className="rounded-[6px] border px-2 py-0.5 font-mono-tabular text-[10px] font-semibold"
                style={{
                  color: statusMeta(selectedAgent.status).color,
                  backgroundColor: statusMeta(selectedAgent.status).bg,
                  borderColor: statusMeta(selectedAgent.status).border,
                }}
              >
                {statusMeta(selectedAgent.status).label}
              </span>
            }
          />
          <div className="flex-1 overflow-y-auto p-5 space-y-5 text-[13px]">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-[#D5D2EE] bg-[#F0EFF9] text-[#7771B9]">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-[18px] font-semibold text-[#172B3D]">
                  {selectedAgent.name}
                </h2>
                <p className="mt-1 text-[#63778A]">{selectedAgent.purpose}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 rounded-[12px] border border-[#D5E0E8] bg-[#EAF0F5] p-4 font-mono-tabular text-[11px] sm:grid-cols-3">
              <div>
                <div className="text-[#63778A]">Current Task</div>
                <div className="mt-1 font-sans font-medium text-[12px] text-[#172B3D]">
                  {selectedAgent.recentTask}
                </div>
              </div>
              <div>
                <div className="text-[#63778A]">Last Execution</div>
                <div className="mt-1 font-semibold text-[#7771B9]">
                  {formatTimestampCompact(selectedAgent.lastExecution)}
                </div>
              </div>
              <div>
                <div className="text-[#63778A]">Execution Duration</div>
                <div className="mt-1 font-semibold text-[#168A96]">
                  {selectedAgent.durationMs !== null ? `${selectedAgent.durationMs} ms` : 'Unavailable'}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-[12px] border border-[#D5E0E8] bg-[#F1F5F8] p-4">
                <div className="aegis-label mb-1.5">Input Summary</div>
                <p className="text-[12px] text-[#63778A]">
                  {selectedAgent.inputSummary ||
                    (selectedAgent.upstreamIds.length > 0
                      ? `Receives structured state from: ${selectedAgent.upstreamIds.join(', ')}`
                      : 'External APIs, sensor telemetry & incoming incident queues')}
                </p>
              </div>
              <div className="rounded-[12px] border border-[#D5E0E8] bg-[#F1F5F8] p-4">
                <div className="aegis-label mb-1.5">Output Summary</div>
                <p className="text-[12px] font-medium text-[#172B3D]">
                  {selectedAgent.outputSummary || selectedAgent.recentTask}
                </p>
              </div>
            </div>

            <div>
              <div className="aegis-label mb-2">Execution Logs &amp; Handled Failures</div>
              <div className="space-y-2">
                {selectedAgent.executionHistory.map((h) => (
                  <div
                    key={h.runId}
                    className={cn(
                      'rounded-[10px] border p-3 text-[12px]',
                      h.status === 'HANDLED_FAILURE'
                        ? 'border-[#EED6AA] bg-[#FBF3E5]'
                        : 'border-[#D5E0E8] bg-[#F1F5F8]'
                    )}
                  >
                    <div className="flex justify-between font-mono-tabular text-[11px]">
                      <span className="font-semibold text-[#7771B9]">{h.runId}</span>
                      <span
                        className={cn(
                          'font-semibold',
                          h.status === 'HANDLED_FAILURE' ? 'text-[#D69A3B]' : 'text-[#329779]'
                        )}
                      >
                        {h.status} · {h.durationMs}ms · {formatTimestampCompact(h.timestamp)}
                      </span>
                    </div>
                    <div className="mt-1 text-[#172B3D]">{h.summary}</div>
                    {h.errorDetail && (
                      <div className="mt-1 font-mono-tabular text-[11px] text-[#D69A3B]">
                        {h.errorDetail}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </AuthoritySurface>
      </div>

      {/* Multi-Agent Execution Timeline */}
      <AuthoritySurface className="p-4">
        <div className="mb-3 flex items-center gap-2">
          <Clock className="h-4 w-4 text-[#7771B9]" />
          <h2 className="font-display text-[14px] font-semibold text-[#172B3D]">
            Multi-Agent Workflow Execution Timeline
          </h2>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2">
          {timelineEvents.map((ev, idx) => (
            <button
              key={`${ev.runId}-${idx}`}
              type="button"
              onClick={() => setSelectedId(ev.agentId)}
              className="min-w-[230px] shrink-0 rounded-[10px] border border-[#D5E0E8] bg-[#F1F5F8] p-3 text-left transition-colors hover:border-[#7771B9] hover:bg-white"
            >
              <div className="flex items-center justify-between font-mono-tabular text-[10px]">
                <span className="font-semibold text-[#7771B9]">{ev.runId}</span>
                <span className={cn('font-semibold', ev.status === 'HANDLED_FAILURE' ? 'text-[#D69A3B]' : 'text-[#329779]')}>
                  {ev.status}
                </span>
              </div>
              <div className="mt-1 font-semibold text-[#172B3D] text-[12px]">{ev.agentName}</div>
              <div className="mt-0.5 truncate text-[11px] text-[#63778A]">{ev.summary}</div>
            </button>
          ))}
        </div>
      </AuthoritySurface>
    </div>
  );
};
