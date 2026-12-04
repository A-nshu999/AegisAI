import React, { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DISASTER_STYLES, type SeverityLevel } from '@/config/disasterStyles';
import { useAegis } from '@/context/AegisContext';
import { AuthorityPageHeader, AuthoritySurface } from '@/components/authority/AuthorityPrimitives';
import { DataClassBadge } from '@/components/ui/InstrumentPrimitives';

export const AnalyticsPage: React.FC = () => {
  const { region, filteredEvents, incidents, sosRequests, resources } = useAegis();
  const [timeRange, setTimeRange] = useState<'ALL' | '24H' | '7D' | '30D'>('ALL');

  const scopedEvents = useMemo(() => {
    if (timeRange === 'ALL') return filteredEvents;
    const ms =
      timeRange === '24H'
        ? 86_400_000
        : timeRange === '7D'
          ? 7 * 86_400_000
          : 30 * 86_400_000;
    const now = Date.now();
    return filteredEvents.filter((e) => now - Date.parse(e.timestamp) <= ms);
  }, [filteredEvents, timeRange]);

  const exportAnalyticsJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      region: region.code,
      timeRange,
      eventsCount: scopedEvents.length,
      incidentsCount: incidents.length,
      sosCount: sosRequests.length,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aegisai-analytics-${region.code.toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const categoryData = useMemo(() => {
    const counts = new Map<string, number>();
    for (const e of scopedEvents) {
      counts.set(e.category, (counts.get(e.category) || 0) + 1);
    }
    const paletteCycle = ['#168A96', '#3678B8', '#7771B9', '#329779', '#D69A3B', '#D45C61'];
    return Array.from(counts.entries()).map(([cat, count], index) => ({
      name: DISASTER_STYLES[cat as keyof typeof DISASTER_STYLES]?.shortLabel || cat,
      count,
      color: paletteCycle[index % paletteCycle.length],
    }));
  }, [scopedEvents]);

  const severityData = useMemo(() => {
    const severityColors: Record<SeverityLevel, string> = {
      CRITICAL: '#D45C61',
      HIGH: '#D69A3B',
      MODERATE: '#3678B8',
      LOW: '#329779',
    };
    const levels: SeverityLevel[] = ['CRITICAL', 'HIGH', 'MODERATE', 'LOW'];
    return levels.map((lvl) => ({
      level: lvl,
      count: scopedEvents.filter((e) => e.severity === lvl).length,
      color: severityColors[lvl],
    }));
  }, [scopedEvents]);

  const stateDistribution = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of scopedEvents) {
      map.set(e.regionCode, (map.get(e.regionCode) || 0) + 1);
    }
    return Array.from(map.entries())
      .map(([code, events]) => ({ code, events }))
      .sort((a, b) => b.events - a.events);
  }, [scopedEvents]);

  const resourceUtilization = useMemo(
    () =>
      resources.map((r) => ({
        name: `${r.regionCode} · ${r.category.slice(0, 4).toUpperCase()}`,
        allocatedPct: r.available > 0 ? Math.round((r.allocated / r.available) * 100) : 0,
      })),
    [resources]
  );

  const timelineData = useMemo(() => {
    const buckets = [
      { window: '0–2H', events: 0, incidents: 0 },
      { window: '2–6H', events: 0, incidents: 0 },
      { window: '6–24H', events: 0, incidents: 0 },
      { window: '>24H', events: 0, incidents: 0 },
    ];
    const now = Date.now();
    for (const e of scopedEvents) {
      const hrs = (now - Date.parse(e.timestamp)) / 3_600_000;
      if (hrs <= 2) buckets[0].events++;
      else if (hrs <= 6) buckets[1].events++;
      else if (hrs <= 24) buckets[2].events++;
      else buckets[3].events++;
    }
    for (const i of incidents) {
      const hrs = (now - Date.parse(i.reportedAt)) / 3_600_000;
      if (hrs <= 2) buckets[0].incidents++;
      else if (hrs <= 6) buckets[1].incidents++;
      else if (hrs <= 24) buckets[2].incidents++;
      else buckets[3].incidents++;
    }
    return buckets;
  }, [scopedEvents, incidents]);

  const tooltipStyle = {
    backgroundColor: '#FFFFFF',
    border: '1px solid #D5E0E8',
    borderRadius: '8px',
    fontFamily: 'Inter, sans-serif',
    fontSize: '12px',
    color: '#172B3D',
    boxShadow: '0 8px 24px rgba(23, 43, 61, 0.12)',
  };

  return (
    <div className="min-h-full bg-[#F1F5F8] p-4 text-[#172B3D] sm:p-6 space-y-5">
      <AuthorityPageHeader
        eyebrow="INTELLIGENCE & TELEMETRY"
        title="Disaster Intelligence & Analytical Metrics"
        subtitle="Derived from active telemetry & demo baseline records"
        regionCode={region.code}
        regionName={region.name}
        badges={<DataClassBadge dataClass="DEMO" />}
        actions={
          <>
            <select
              aria-label="Analytics time range"
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value as 'ALL' | '24H' | '7D' | '30D')}
              className="h-8.5 rounded-[8px] border border-[#D5E0E8] bg-white px-3 text-[12px] font-medium text-[#172B3D] focus:border-[#168A96] focus:outline-none"
            >
              <option value="ALL">All Time</option>
              <option value="24H">Last 24 Hours</option>
              <option value="7D">Last 7 Days</option>
              <option value="30D">Last 30 Days</option>
            </select>
            <button
              type="button"
              onClick={exportAnalyticsJson}
              className="aegis-btn-secondary inline-flex h-8.5 items-center gap-1.5 px-3 text-[12px]"
            >
              <Download className="h-3.5 w-3.5 text-[#168A96]" />
              <span>Export JSON</span>
            </button>
          </>
        }
      />

      {/* Analytical Summary Metrics */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <AuthoritySurface className="p-4">
          <div className="font-mono-tabular text-[10px] font-semibold uppercase tracking-wider text-[#63778A]">
            Total Tracked Events
          </div>
          <div className="mt-1.5 font-mono-tabular text-[26px] font-semibold text-[#172B3D]">
            {scopedEvents.length}
          </div>
          <div className="mt-1 text-[11px] font-medium text-[#3678B8]">
            {scopedEvents.filter((e) => e.dataClass === 'LIVE').length} live feeds · {timeRange}
          </div>
        </AuthoritySurface>
        <AuthoritySurface className="p-4">
          <div className="font-mono-tabular text-[10px] font-semibold uppercase tracking-wider text-[#63778A]">
            Verified Incidents
          </div>
          <div className="mt-1.5 font-mono-tabular text-[26px] font-semibold text-[#172B3D]">
            {incidents.filter((i) => i.verificationStatus === 'VERIFIED').length} / {incidents.length}
          </div>
          <div className="mt-1 text-[11px] font-medium text-[#329779]">Workflow checked</div>
        </AuthoritySurface>
        <AuthoritySurface className="p-4">
          <div className="font-mono-tabular text-[10px] font-semibold uppercase tracking-wider text-[#63778A]">
            SOS Queue
          </div>
          <div className="mt-1.5 font-mono-tabular text-[26px] font-semibold text-[#172B3D]">
            {sosRequests.length}
          </div>
          <div className="mt-1 text-[11px] font-medium text-[#D45C61]">
            {sosRequests.filter((s) => s.severity === 'CRITICAL').length} critical priority
          </div>
        </AuthoritySurface>
        <AuthoritySurface className="p-4">
          <div className="font-mono-tabular text-[10px] font-semibold uppercase tracking-wider text-[#63778A]">
            Resource Depots
          </div>
          <div className="mt-1.5 font-mono-tabular text-[26px] font-semibold text-[#172B3D]">
            {resources.length}
          </div>
          <div className="mt-1 text-[11px] font-medium text-[#7771B9]">7 categories tracked</div>
        </AuthoritySurface>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <AuthoritySurface className="p-5">
          <h2 className="font-display text-[14px] font-semibold text-[#172B3D]">
            Hazard Frequency by Category
          </h2>
          <div className="mt-3 h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData}>
                <CartesianGrid stroke="#E4EBF1" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: '#63778A', fontSize: 11 }} stroke="#D5E0E8" />
                <YAxis allowDecimals={false} tick={{ fill: '#63778A', fontSize: 11 }} stroke="#D5E0E8" />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" name="Events" radius={[4, 4, 0, 0]}>
                  {categoryData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </AuthoritySurface>

        <AuthoritySurface className="p-5">
          <h2 className="font-display text-[14px] font-semibold text-[#172B3D]">
            Severity Distribution
          </h2>
          <div className="mt-3 h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={severityData}>
                <CartesianGrid stroke="#E4EBF1" vertical={false} />
                <XAxis dataKey="level" tick={{ fill: '#63778A', fontSize: 11 }} stroke="#D5E0E8" />
                <YAxis allowDecimals={false} tick={{ fill: '#63778A', fontSize: 11 }} stroke="#D5E0E8" />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" name="Count" radius={[4, 4, 0, 0]}>
                  {severityData.map((entry) => (
                    <Cell key={entry.level} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </AuthoritySurface>

        <AuthoritySurface className="p-5">
          <h2 className="font-display text-[14px] font-semibold text-[#172B3D]">
            Temporal Event &amp; Incident Profile
          </h2>
          <div className="mt-3 h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timelineData}>
                <CartesianGrid stroke="#E4EBF1" />
                <XAxis dataKey="window" tick={{ fill: '#63778A', fontSize: 11 }} stroke="#D5E0E8" />
                <YAxis allowDecimals={false} tick={{ fill: '#63778A', fontSize: 11 }} stroke="#D5E0E8" />
                <Tooltip contentStyle={tooltipStyle} />
                <Area
                  type="monotone"
                  dataKey="events"
                  name="Disaster Events"
                  stroke="#3678B8"
                  fill="#3678B8"
                  fillOpacity={0.14}
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="incidents"
                  name="Incidents"
                  stroke="#168A96"
                  fill="#168A96"
                  fillOpacity={0.14}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </AuthoritySurface>

        <AuthoritySurface className="p-5">
          <h2 className="font-display text-[14px] font-semibold text-[#172B3D]">
            State-Wise Events &amp; Depot Allocation %
          </h2>
          <div className="mt-3 h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stateDistribution.length > 1 ? stateDistribution : resourceUtilization}>
                <CartesianGrid stroke="#E4EBF1" vertical={false} />
                <XAxis
                  dataKey={stateDistribution.length > 1 ? 'code' : 'name'}
                  tick={{ fill: '#63778A', fontSize: 11 }}
                  stroke="#D5E0E8"
                />
                <YAxis allowDecimals={false} tick={{ fill: '#63778A', fontSize: 11 }} stroke="#D5E0E8" />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar
                  dataKey={stateDistribution.length > 1 ? 'events' : 'allocatedPct'}
                  name={stateDistribution.length > 1 ? 'Events' : 'Allocated %'}
                  fill="#7771B9"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </AuthoritySurface>
      </div>
    </div>
  );
};
