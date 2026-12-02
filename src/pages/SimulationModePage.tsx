import React, { useEffect, useMemo, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { getRegionById } from '@/config/regions';
import {
  INDIA_SIMULATION_SCENARIOS,
  SIMULATION_PIPELINE_STAGES,
} from '@/services/simulationScenarios';
import { AuthorityPageHeader, AuthoritySurface } from '@/components/authority/AuthorityPrimitives';
import { IndiaDisasterMap } from '@/components/map/IndiaDisasterMap';
import {
  DataClassBadge,
  PanelHeader,
  RegionCodeChip,
  SeverityTag,
} from '@/components/ui/InstrumentPrimitives';
import type { DisasterEvent } from '@/types/aegis';
import { cn } from '@/lib/utils';

export const SimulationModePage: React.FC = () => {
  const [scenarioId, setScenarioId] = useState(INDIA_SIMULATION_SCENARIOS[0].id);
  const [stageIndex, setStageIndex] = useState<number>(-1);
  const [running, setRunning] = useState(false);
  const [logs, setLogs] = useState<{ ts: string; stage: string; msg: string }[]>([]);

  const scenario = useMemo(
    () => INDIA_SIMULATION_SCENARIOS.find((s) => s.id === scenarioId) ?? INDIA_SIMULATION_SCENARIOS[0],
    [scenarioId]
  );

  const simRegion = useMemo(() => getRegionById(scenario.regionId), [scenario.regionId]);

  useEffect(() => {
    if (!running) return;
    if (stageIndex >= SIMULATION_PIPELINE_STAGES.length - 1) {
      setRunning(false);
      return;
    }
    const timer = setTimeout(() => {
      const nextIdx = stageIndex + 1;
      const stage = SIMULATION_PIPELINE_STAGES[nextIdx];
      setStageIndex(nextIdx);
      setLogs((prev) => [
        {
          ts: new Date().toTimeString().slice(0, 8),
          stage: stage.label,
          msg: `[${stage.agentName}] ${stage.detailTemplate} (${scenario.regionCode})`,
        },
        ...prev,
      ]);
    }, 900);
    return () => clearTimeout(timer);
  }, [running, stageIndex, scenario.regionCode]);

  const handleStartOrResume = () => {
    if (stageIndex >= SIMULATION_PIPELINE_STAGES.length - 1) {
      setStageIndex(-1);
      setLogs([]);
    }
    setRunning(true);
  };

  const handleReset = () => {
    setRunning(false);
    setStageIndex(-1);
    setLogs([]);
  };

  const simulatedEvents: DisasterEvent[] = useMemo(() => {
    if (stageIndex < 0) return [];
    return [
      {
        id: scenario.id,
        title: `[SIM] ${scenario.name}`,
        category: scenario.category,
        severity: scenario.severity,
        status: 'ACTIVE',
        regionId: scenario.regionId,
        regionCode: scenario.regionCode,
        regionName: scenario.regionName,
        district: scenario.district,
        locationName: `${scenario.district}, ${scenario.regionName}`,
        lat: scenario.lat,
        lon: scenario.lon,
        timestamp: new Date().toISOString(),
        retrievedAt: new Date().toISOString(),
        source: 'AegisAI Simulation Harness',
        dataClass: 'SIMULATION',
        magnitudeOrIntensity: scenario.triggerMetrics,
        description: scenario.summary,
        validationStatus: 'VALIDATED',
      },
    ];
  }, [scenario, stageIndex]);

  return (
    <div className="mx-auto flex max-w-[1600px] flex-col gap-4 p-5 sm:p-6">
      {/* Persistent Simulation Warning */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#F59E0B]/50 bg-[#F59E0B]/12 px-4 py-2.5 text-[12px] font-semibold text-[#FBBF24]">
        <span>
          DEMO MODE — SIMULATION :: Synthetic multi-agent scenario harness. Outputs are NOT live operational telemetry.
        </span>
        <DataClassBadge dataClass="SIMULATION" />
      </div>

      <AuthorityPageHeader
        title="Multi-Agent Simulation Workspace"
        subtitle="9-stage synthetic workflow across India disaster scenarios"
        regionCode={scenario.regionCode}
        regionName={`${scenario.district}, ${scenario.regionName}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Select simulation scenario"
              value={scenarioId}
              onChange={(e) => {
                setScenarioId(e.target.value);
                handleReset();
              }}
              className="h-9 rounded-lg border border-[#293B52] bg-[#17243A] px-3 text-[12px] text-[#F8FAFC]"
            >
              {INDIA_SIMULATION_SCENARIOS.map((s) => (
                <option key={s.id} value={s.id}>
                  [{s.regionCode}] {s.name}
                </option>
              ))}
            </select>

            {!running ? (
              <button
                type="button"
                onClick={handleStartOrResume}
                className="aegis-btn-primary flex h-9 items-center gap-1.5 px-3.5 text-[12px]"
              >
                <Play className="h-3.5 w-3.5" />
                <span>{stageIndex >= 0 && stageIndex < 8 ? 'Resume' : 'Start'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setRunning(false)}
                className="aegis-btn-secondary flex h-9 items-center gap-1.5 px-3.5 text-[12px] text-[#FBBF24]"
              >
                <Pause className="h-3.5 w-3.5" />
                <span>Pause</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleReset}
              className="aegis-btn-secondary flex h-9 items-center gap-1.5 px-3 text-[12px]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>
        }
      />

      {/* LEFT Scenario & Params | CENTER Map | RIGHT Agent Outputs */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* LEFT */}
        <AuthoritySurface className="flex flex-col p-4 space-y-3 lg:col-span-3">
          <PanelHeader title="Scenario Parameters" className="px-0 pt-0 pb-2" />
          <div className="flex items-center justify-between">
            <RegionCodeChip code={scenario.regionCode} name={scenario.district} />
            <SeverityTag severity={scenario.severity} compact />
          </div>
          <h2 className="font-display text-[16px] font-semibold text-[#F8FAFC]">{scenario.name}</h2>
          <p className="text-[12px] text-[#A7B4C7]">{scenario.summary}</p>
          <div className="rounded-xl border border-[#293B52] bg-[#111C2E] p-3 text-[11px] space-y-1.5">
            <div className="text-[#7C8BA1]">Input Conditions</div>
            <div className="font-mono-tabular text-[#F8FAFC]">{scenario.triggerMetrics}</div>
            <div className="pt-1 text-[#7C8BA1]">Hazard Classification</div>
            <div className="font-mono-tabular uppercase text-[#38BDF8]">{scenario.category}</div>
          </div>
        </AuthoritySurface>

        {/* CENTER Map */}
        <div className="h-[420px] lg:col-span-5">
          <IndiaDisasterMap
            region={simRegion}
            events={simulatedEvents}
            onResetRegion={handleReset}
            heightClass="h-full"
            showLayerPanel={false}
          />
        </div>

        {/* RIGHT Outputs */}
        <AuthoritySurface className="flex h-[420px] flex-col overflow-hidden lg:col-span-4">
          <PanelHeader
            title="Simulated Agent Outputs"
            rightSlot={<DataClassBadge dataClass="SIMULATION" />}
          />
          <div className="flex-1 overflow-y-auto p-4 space-y-3 text-[12px]">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-[#293B52] bg-[#111C2E] p-3">
                <div className="text-[11px] text-[#7C8BA1]">Risk Update</div>
                <div className="font-display text-[18px] font-bold text-[#F97316]">
                  {stageIndex >= 3 ? `${scenario.simulatedRiskScore}/100` : 'Pending'}
                </div>
              </div>
              <div className="rounded-xl border border-[#293B52] bg-[#111C2E] p-3">
                <div className="text-[11px] text-[#7C8BA1]">Generated SOS</div>
                <div className="font-display text-[18px] font-bold text-[#EF4444]">
                  {stageIndex >= 5 ? scenario.simulatedSosCount : 'Pending'}
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-[#293B52] bg-[#111C2E] p-3">
              <div className="text-[11px] text-[#7C8BA1]">Resource &amp; Route Recommendation</div>
              <div className="mt-1 text-[#F8FAFC]">
                {stageIndex >= 7
                  ? `Candidate evacuation & rescue corridors staged for ${scenario.district} (${scenario.regionCode}) [SIMULATION].`
                  : 'Run simulation past Stage 07–08 to generate logistics & routing outputs.'}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="aegis-label">Step Log ({logs.length})</div>
              {logs.length === 0 ? (
                <div className="text-[12px] text-[#7C8BA1]">Click Start to run the 9-stage pipeline.</div>
              ) : (
                logs.map((l, i) => (
                  <div key={i} className="rounded-lg border border-[#293B52] bg-[#111C2E] p-2.5 font-mono-tabular text-[10px]">
                    <div className="flex justify-between text-[#38BDF8]">
                      <span>{l.stage}</span>
                      <span className="text-[#7C8BA1]">{l.ts}</span>
                    </div>
                    <div className="mt-0.5 text-[#A7B4C7]">{l.msg}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        </AuthoritySurface>
      </div>

      {/* BOTTOM 9-Stage Execution Timeline */}
      <AuthoritySurface className="p-4">
        <PanelHeader
          title="Simulation Execution Timeline"
          count={`${Math.max(0, stageIndex + 1)}/9`}
          className="px-0 pt-0 pb-2.5 mb-3"
        />
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-9">
          {SIMULATION_PIPELINE_STAGES.map((st, idx) => {
            const completed = idx < stageIndex || (idx === stageIndex && !running && stageIndex === 8);
            const active = idx === stageIndex && running;
            return (
              <div
                key={st.id}
                className={cn(
                  'rounded-lg border p-2.5 text-center transition-colors',
                  active && 'border-[#38BDF8] bg-[#38BDF8]/15',
                  completed && 'border-[#22C55E]/50 bg-[#22C55E]/10',
                  !active && !completed && 'border-[#293B52] bg-[#111C2E]'
                )}
              >
                <div className="font-mono-tabular text-[10px] text-[#7C8BA1]">0{idx + 1}</div>
                <div className="mt-0.5 font-display text-[11px] font-semibold text-[#F8FAFC]">
                  {st.label}
                </div>
                <div className="mt-1 font-mono-tabular text-[9px]">
                  {active ? (
                    <span className="text-[#38BDF8]">RUNNING</span>
                  ) : completed ? (
                    <span className="text-[#22C55E]">DONE</span>
                  ) : (
                    <span className="text-[#7C8BA1]">QUEUED</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </AuthoritySurface>
    </div>
  );
};
