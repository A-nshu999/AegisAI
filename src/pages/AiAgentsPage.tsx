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
        return { color: '#22C55E', label: 'COMPLETED' };
      case 'RUNNING':
        return { color: '#38BDF8', label: 'RUNNING' };
      case 'DEGRADED':
        return { color: '#F59E0B', label: 'DEGRADED' };
      case 'ERROR':
        return { color: '#EF4444', label: 'ERROR' };
      default:
        return { color: '#7C8BA1', label: 'IDLE' };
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
    <div className="mx-auto flex max-w-[1600px] flex-col gap-4 p-5 sm:p-6">
      <AuthorityPageHeader
        title="AI Agents Monitoring Workspace"
        subtitle="11 specialized disaster-intelligence agents · Status reflects actual execution state (idle agents never shown running)"
        badges={<DataClassBadge dataClass="DEMO" />}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* LEFT: 11-Agent Directory */}
        <AuthoritySurface className="flex h-[540px] flex-col overflow-hidden lg:col-span-4">
          <PanelHeader title="Agent Directory" count={agents.length} />
          <div className="flex-1 divide-y divide-[#293B52] overflow-y-auto">
            {agents.map((ag) => {
              const st = statusMeta(ag.status);
              const selected = selectedAgent.id === ag.id;
              return (
                <button
                  key={ag.id}
                  type="button"
                  onClick={() => setSelectedId(ag.id)}
                  className={cn(
                    'flex w-full items-center justify-between gap-3 p-3.5 text-left transition-colors hover:bg-[#20324A]/65',
                    selected && 'bg-[#20324A]'
                  )}
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span
                      className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: st.color }}
                    />
                    <div className="min-w-0">
                      <div className="font-medium text-[#F8FAFC] text-[13px]">{ag.name}</div>
                      <div className="mt-0.5 truncate text-[11px] text-[#A7B4C7]">{ag.recentTask}</div>
                    </div>
                  </div>
                  <div className="shrink-0 text-right font-mono-tabular text-[10px]">
                    <div style={{ color: st.color }}>{st.label}</div>
                    <div className="text-[#7C8BA1]">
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
            rightSlot={
              <span
                className="rounded-md border px-2 py-0.5 font-mono-tabular text-[10px] font-semibold"
                style={{
                  color: statusMeta(selectedAgent.status).color,
                  borderColor: statusMeta(selectedAgent.status).color,
                }}
              >
                {statusMeta(selectedAgent.status).label}
              </span>
            }
          />
          <div className="flex-1 overflow-y-auto p-5 space-y-5 text-[13px]">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#293B52] bg-[#111C2E] text-[#38BDF8]">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-[18px] font-bold text-[#F8FAFC]">
                  {selectedAgent.name}
                </h2>
                <p className="mt-1 text-[#A7B4C7]">{selectedAgent.purpose}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 rounded-xl border border-[#293B52] bg-[#111C2E] p-4 font-mono-tabular text-[11px]">
              <div>
                <div className="text-[#7C8BA1]">Current Task</div>
                <div className="mt-1 font-sans text-[12px] text-[#F8FAFC]">
                  {selectedAgent.recentTask}
                </div>
              </div>
              <div>
                <div className="text-[#7C8BA1]">Last Execution</div>
                <div className="mt-1 text-[#38BDF8]">
                  {formatTimestampCompact(selectedAgent.lastExecution)}
                </div>
              </div>
              <div>
                <div className="text-[#7C8BA1]">Execution Duration</div>
                <div className="mt-1 text-[#2DD4BF]">
                  {selectedAgent.durationMs !== null ? `${selectedAgent.durationMs} ms` : 'Unavailable'}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-[#293B52] bg-[#111C2E] p-4">
                <div className="aegis-label mb-1.5">Input Summary</div>
                <p className="text-[12px] text-[#A7B4C7]">
                  {selectedAgent.inputSummary ||
                    (selectedAgent.upstreamIds.length > 0
                      ? `Receives structured state from: ${selectedAgent.upstreamIds.join(', ')}`
                      : 'External APIs, sensor telemetry & incoming incident queues')}
                </p>
              </div>
              <div className="rounded-xl border border-[#293B52] bg-[#111C2E] p-4">
                <div className="aegis-label mb-1.5">Output Summary</div>
                <p className="text-[12px] text-[#F8FAFC]">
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
                      'rounded-xl border p-3 text-[12px]',
                      h.status === 'HANDLED_FAILURE'
                        ? 'border-[#F97316]/50 bg-[#F97316]/10'
                        : 'border-[#293B52] bg-[#111C2E]'
                    )}
                  >
                    <div className="flex justify-between font-mono-tabular text-[11px]">
                      <span className="text-[#38BDF8]">{h.runId}</span>
                      <span className={h.status === 'HANDLED_FAILURE' ? 'text-[#FB923C]' : 'text-[#22C55E]'}>
                        {h.status} · {h.durationMs}ms · {formatTimestampCompact(h.timestamp)}
                      </span>
                    </div>
                    <div className="mt-1 text-[#F8FAFC]">{h.summary}</div>
                    {h.errorDetail && (
                      <div className="mt-1 font-mono-tabular text-[11px] text-[#FB923C]">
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
          <Clock className="h-4 w-4 text-[#38BDF8]" />
          <h2 className="font-display text-[14px] font-semibold text-[#F8FAFC]">
            Multi-Agent Workflow Execution Timeline
          </h2>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2">
          {timelineEvents.map((ev, idx) => (
            <button
              key={`${ev.runId}-${idx}`}
              type="button"
              onClick={() => setSelectedId(ev.agentId)}
              className="min-w-[230px] shrink-0 rounded-xl border border-[#293B52] bg-[#111C2E] p-3 text-left hover:border-[#38BDF8]"
            >
              <div className="flex items-center justify-between font-mono-tabular text-[10px]">
                <span className="text-[#38BDF8]">{ev.runId}</span>
                <span className={ev.status === 'HANDLED_FAILURE' ? 'text-[#FB923C]' : 'text-[#22C55E]'}>
                  {ev.status}
                </span>
              </div>
              <div className="mt-1 font-semibold text-[#F8FAFC] text-[12px]">{ev.agentName}</div>
              <div className="mt-0.5 truncate text-[11px] text-[#A7B4C7]">{ev.summary}</div>
            </button>
          ))}
        </div>
      </AuthoritySurface>
    </div>
  );
};
