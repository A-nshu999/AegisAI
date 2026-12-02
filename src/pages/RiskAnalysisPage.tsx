import React, { useMemo } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { DISASTER_STYLES, SEVERITY_STYLES } from '@/config/disasterStyles';
import { INDIAN_REGIONS } from '@/config/regions';
import { useAegis } from '@/context/AegisContext';
import { AuthorityPageHeader, AuthoritySurface } from '@/components/authority/AuthorityPrimitives';
import { HazardGlyph } from '@/components/ui/HazardGlyph';
import {
  DataClassBadge,
  RegionCodeChip,
  SeverityTag,
} from '@/components/ui/InstrumentPrimitives';
import { formatTimestampCompact } from '@/lib/utils';

export const RiskAnalysisPage: React.FC = () => {
  const { region, riskZones, events, setRegionId } = useAegis();

  const stateComparison = useMemo(() => {
    return INDIAN_REGIONS.map((st) => {
      const stZones = riskZones.filter((z) => z.regionId === st.id && z.riskScore !== null);
      const stEvents = events.filter((e) => e.regionId === st.id);
      const maxScore = stZones.length > 0 ? Math.max(...stZones.map((z) => z.riskScore ?? 0)) : null;
      return {
        id: st.id,
        code: st.code,
        name: st.name,
        eventCount: stEvents.length,
        maxScore,
        hasInsufficient: riskZones.some(
          (z) => z.regionId === st.id && z.riskLevel === 'INSUFFICIENT_DATA'
        ),
      };
    })
      .filter((r) => r.eventCount > 0 || r.maxScore !== null || r.hasInsufficient)
      .sort((a, b) => (b.maxScore ?? -1) - (a.maxScore ?? -1));
  }, [riskZones, events]);

  return (
    <div className="min-h-full bg-[#0B1220] p-4 text-[#F8FAFC] sm:p-6 space-y-5">
      <AuthorityPageHeader
        title="Regional Risk Analysis"
        subtitle="Multi-factor hazard exposure estimates · Scores are analytical indicators, not guarantees"
        regionCode={region.code}
        regionName={region.name}
        badges={<DataClassBadge dataClass="DEMO" />}
      />

      {/* Transparency Notice */}
      <AuthoritySurface className="border-[#38BDF8]/35 bg-[#111C2E] px-4 py-3 text-[12px] text-[#A7B4C7]">
        <strong className="font-semibold text-[#38BDF8]">Methodology Note:</strong> Risk scores reflect
        rule-weighted demonstration indicators. Zones lacking required sensor inputs return{' '}
        <span className="font-mono-tabular font-medium text-[#F59E0B]">INSUFFICIENT_DATA</span> instead of a
        fabricated numeric score. Model confidence displays as <span className="font-mono-tabular">N/A</span>{' '}
        when no validated supervised checkpoint is attached.
      </AuthoritySurface>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Ranked State Exposure Bar Chart */}
        <AuthoritySurface className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#293B52] bg-[#111C2E] px-4 py-3">
            <h2 className="font-display text-[14px] font-semibold text-[#F8FAFC]">
              State-Wise Assessed Risk Score
            </h2>
            <span className="font-mono-tabular text-[11px] text-[#A7B4C7]">
              {stateComparison.length} REGIONS
            </span>
          </div>
          <div className="h-[280px] p-4">
            {stateComparison.filter((s) => s.maxScore !== null).length === 0 ? (
              <div className="flex h-full items-center justify-center font-mono-tabular text-[12px] text-[#7C8BA1]">
                No scored risk zones in {region.code}
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={stateComparison.filter((s) => s.maxScore !== null)}
                  layout="vertical"
                  margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
                >
                  <CartesianGrid stroke="#293B52" horizontal={false} />
                  <XAxis
                    type="number"
                    domain={[0, 100]}
                    tick={{ fill: '#A7B4C7', fontSize: 11 }}
                    stroke="#293B52"
                  />
                  <YAxis
                    type="category"
                    dataKey="code"
                    width={38}
                    tick={{ fill: '#38BDF8', fontSize: 11 }}
                    stroke="#293B52"
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#111C2E',
                      border: '1px solid #293B52',
                      borderRadius: '8px',
                      fontSize: '12px',
                      color: '#F8FAFC',
                    }}
                  />
                  <Bar dataKey="maxScore" name="Risk Index (0-100)" radius={[0, 4, 4, 0]}>
                    {stateComparison
                      .filter((s) => s.maxScore !== null)
                      .map((entry) => (
                        <Cell
                          key={entry.id}
                          fill={
                            (entry.maxScore ?? 0) >= 85
                              ? '#EF4444'
                              : (entry.maxScore ?? 0) >= 70
                                ? '#F97316'
                                : '#F59E0B'
                          }
                        />
                      ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </AuthoritySurface>

        {/* India 36-Region Heat Matrix */}
        <AuthoritySurface className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#293B52] bg-[#111C2E] px-4 py-3">
            <h2 className="font-display text-[14px] font-semibold text-[#F8FAFC]">
              All-India 36-Region Hazard Matrix
            </h2>
            <span className="text-[11px] text-[#A7B4C7]">Click region to scope</span>
          </div>
          <div className="grid grid-cols-6 gap-1.5 p-4 sm:grid-cols-9">
            {INDIAN_REGIONS.map((st) => {
              const rz = riskZones.find((z) => z.regionId === st.id);
              const evtCount = events.filter((e) => e.regionId === st.id).length;
              const isSelected = region.id === st.id;
              const styleClass =
                rz?.riskLevel === 'CRITICAL'
                  ? 'border-[#EF4444]/60 bg-[#EF4444]/15 text-[#EF4444]'
                  : rz?.riskLevel === 'HIGH'
                    ? 'border-[#F97316]/60 bg-[#F97316]/15 text-[#F97316]'
                    : rz?.riskLevel === 'INSUFFICIENT_DATA'
                      ? 'border-[#7C8BA1]/50 bg-[#111C2E] text-[#A7B4C7]'
                      : evtCount > 0
                        ? 'border-[#38BDF8]/45 bg-[#38BDF8]/10 text-[#38BDF8]'
                        : 'border-[#293B52] bg-[#111C2E] text-[#7C8BA1]';
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setRegionId(st.id)}
                  title={`${st.name} (${st.code}) — ${rz ? rz.riskLevel : `${evtCount} events`}`}
                  className={`flex flex-col items-center justify-center rounded-lg border py-2 font-mono-tabular text-[11px] transition-colors hover:border-[#38BDF8] ${styleClass} ${
                    isSelected ? 'ring-1 ring-[#38BDF8]' : ''
                  }`}
                >
                  <span className="font-semibold">{st.code}</span>
                  <span className="text-[9px] opacity-85">
                    {rz?.riskScore !== undefined && rz?.riskScore !== null
                      ? rz.riskScore
                      : evtCount > 0
                        ? `${evtCount}e`
                        : '—'}
                  </span>
                </button>
              );
            })}
          </div>
        </AuthoritySurface>
      </div>

      {/* Detailed Risk Zone Breakdown Cards */}
      <AuthoritySurface className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#293B52] bg-[#111C2E] px-4 py-3">
          <h2 className="font-display text-[14px] font-semibold text-[#F8FAFC]">
            Assessed Risk Zones &amp; Contributing Factors
          </h2>
          <span className="font-mono-tabular text-[11px] text-[#A7B4C7]">
            {riskZones.length} ZONES
          </span>
        </div>
        <div className="divide-y divide-[#293B52]">
          {riskZones.map((rz) => (
            <div key={rz.id} className="grid grid-cols-1 gap-4 p-4 lg:grid-cols-[270px_1fr_250px]">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono-tabular text-[11px] font-semibold text-[#38BDF8]">
                    {rz.id}
                  </span>
                  <SeverityTag severity={rz.riskLevel} />
                </div>
                <div className="flex items-center gap-2">
                  <HazardGlyph category={rz.hazard} size={16} />
                  <span className="font-semibold text-[#F8FAFC]">
                    {rz.district || rz.regionName}
                  </span>
                  <RegionCodeChip code={rz.regionCode} />
                </div>
                <div className="font-mono-tabular text-[11px] text-[#A7B4C7]">
                  Score:{' '}
                  <strong
                    style={{
                      color:
                        rz.riskLevel === 'INSUFFICIENT_DATA'
                          ? '#A7B4C7'
                          : SEVERITY_STYLES[rz.riskLevel].color,
                    }}
                  >
                    {rz.riskScore !== null ? `${rz.riskScore} / 100` : 'INSUFFICIENT DATA'}
                  </strong>{' '}
                  · Conf: {rz.modelConfidence !== null ? `${rz.modelConfidence}%` : 'N/A'}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {rz.factors.map((f) => (
                  <div
                    key={f.name}
                    className={`flex items-center justify-between rounded-lg border px-3 py-1.5 text-[11px] ${
                      f.available
                        ? 'border-[#293B52] bg-[#111C2E]'
                        : 'border-[#F59E0B]/35 bg-[#F59E0B]/5'
                    }`}
                  >
                    <span className="text-[#A7B4C7]">{f.name}</span>
                    <span
                      className={`font-mono-tabular text-[11px] font-medium ${
                        f.available ? 'text-[#F8FAFC]' : 'text-[#F59E0B]'
                      }`}
                    >
                      {f.value}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex flex-col justify-between text-[11px]">
                <p className="text-[#A7B4C7] leading-relaxed">{rz.limitations}</p>
                <div className="mt-2 flex items-center justify-between font-mono-tabular text-[10px] text-[#7C8BA1]">
                  <span>{DISASTER_STYLES[rz.hazard].shortLabel}</span>
                  <span>{formatTimestampCompact(rz.lastUpdated)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </AuthoritySurface>
    </div>
  );
};
