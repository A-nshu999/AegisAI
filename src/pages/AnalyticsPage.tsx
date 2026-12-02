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
import { DISASTER_STYLES, SEVERITY_STYLES, type SeverityLevel } from '@/config/disasterStyles';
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
    return Array.from(counts.entries()).map(([cat, count]) => ({
      name: DISASTER_STYLES[cat as keyof typeof DISASTER_STYLES]?.shortLabel || cat,
      count,
      color: DISASTER_STYLES[cat as keyof typeof DISASTER_STYLES]?.color || '#38BDF8',
    }));
  }, [scopedEvents]);

  const severityData = useMemo(() => {
    const levels: SeverityLevel[] = ['CRITICAL', 'HIGH', 'MODERATE', 'LOW'];
    return levels.map((lvl) => ({
      level: lvl,
      count: scopedEvents.filter((e) => e.severity === lvl).length,
      color: SEVERITY_STYLES[lvl].color,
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
    backgroundColor: '#111C2E',
    border: '1px solid #293B52',
    borderRadius: '8px',
    fontFamily: 'Inter',
    fontSize: '12px',
    color: '#F8FAFC',
  };

  return (
    <div className="min-h-full bg-[#0B1220] p-4 text-[#F8FAFC] sm:p-6 space-y-5">
      <AuthorityPageHeader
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
              className="h-9 rounded-lg border border-[#293B52] bg-[#111C2E] px-3 text-[12px] font-medium text-[#F8FAFC] focus:border-[#38BDF8] focus:outline-none"
            >
              <option value="ALL">All Time</option>
              <option value="24H">Last 24 Hours</option>
              <option value="7D">Last 7 Days</option>
              <option value="30D">Last 30 Days</option>
            </select>
            <button
              type="button"
              onClick={exportAnalyticsJson}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#293B52] bg-[#17243A] px-3 text-[12px] font-semibold text-[#F8FAFC] transition-colors hover:border-[#38BDF8] hover:bg-[#20324A]"
            >
              <Download className="h-3.5 w-3.5 text-[#38BDF8]" />
              <span>Export JSON</span>
            </button>
          </>
        }
      />

      {/* Analytical Summary Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <AuthoritySurface className="p-4">
          <div className="text-[12px] font-medium text-[#A7B4C7]">Total Tracked Events</div>
          <div className="mt-1 font-display text-[26px] font-bold text-[#F8FAFC]">
            {scopedEvents.length}
          </div>
          <div className="mt-1 text-[11px] text-[#38BDF8]">
            {scopedEvents.filter((e) => e.dataClass === 'LIVE').length} live feeds · {timeRange}
          </div>
        </AuthoritySurface>
        <AuthoritySurface className="p-4">
          <div className="text-[12px] font-medium text-[#A7B4C7]">Verified Incidents</div>
          <div className="mt-1 font-display text-[26px] font-bold text-[#F8FAFC]">
            {incidents.filter((i) => i.verificationStatus === 'VERIFIED').length} / {incidents.length}
          </div>
          <div className="mt-1 text-[11px] text-[#2DD4BF]">Workflow checked</div>
        </AuthoritySurface>
        <AuthoritySurface className="p-4">
          <div className="text-[12px] font-medium text-[#A7B4C7]">SOS Queue</div>
          <div className="mt-1 font-display text-[26px] font-bold text-[#F8FAFC]">
            {sosRequests.length}
          </div>
          <div className="mt-1 text-[11px] text-[#EF4444]">
            {sosRequests.filter((s) => s.severity === 'CRITICAL').length} critical priority
          </div>
        </AuthoritySurface>
        <AuthoritySurface className="p-4">
          <div className="text-[12px] font-medium text-[#A7B4C7]">Resource Depots</div>
          <div className="mt-1 font-display text-[26px] font-bold text-[#F8FAFC]">
            {resources.length}
          </div>
          <div className="mt-1 text-[11px] text-[#7C8BA1]">7 categories tracked</div>
        </AuthoritySurface>
      </div>

      {/* Charts Grid — ZERO gradients */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <AuthoritySurface className="p-5">
          <h2 className="font-display text-[15px] font-semibold text-[#F8FAFC]">
            Hazard Frequency by Category
          </h2>
          <div className="mt-3 h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData}>
                <CartesianGrid stroke="#293B52" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: '#A7B4C7', fontSize: 11 }} stroke="#293B52" />
                <YAxis allowDecimals={false} tick={{ fill: '#A7B4C7', fontSize: 11 }} stroke="#293B52" />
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
          <h2 className="font-display text-[15px] font-semibold text-[#F8FAFC]">
            Severity Distribution
          </h2>
          <div className="mt-3 h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={severityData}>
                <CartesianGrid stroke="#293B52" vertical={false} />
                <XAxis dataKey="level" tick={{ fill: '#A7B4C7', fontSize: 11 }} stroke="#293B52" />
                <YAxis allowDecimals={false} tick={{ fill: '#A7B4C7', fontSize: 11 }} stroke="#293B52" />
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
          <h2 className="font-display text-[15px] font-semibold text-[#F8FAFC]">
            Temporal Event &amp; Incident Profile
          </h2>
          <div className="mt-3 h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timelineData}>
                <CartesianGrid stroke="#293B52" />
                <XAxis dataKey="window" tick={{ fill: '#A7B4C7', fontSize: 11 }} stroke="#293B52" />
                <YAxis allowDecimals={false} tick={{ fill: '#A7B4C7', fontSize: 11 }} stroke="#293B52" />
                <Tooltip contentStyle={tooltipStyle} />
                <Area
                  type="monotone"
                  dataKey="events"
                  name="Disaster Events"
                  stroke="#38BDF8"
                  fill="#38BDF8"
                  fillOpacity={0.18}
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="incidents"
                  name="Incidents"
                  stroke="#2DD4BF"
                  fill="#2DD4BF"
                  fillOpacity={0.15}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </AuthoritySurface>

        <AuthoritySurface className="p-5">
          <h2 className="font-display text-[15px] font-semibold text-[#F8FAFC]">
            State-Wise Events &amp; Depot Allocation %
          </h2>
          <div className="mt-3 h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stateDistribution.length > 1 ? stateDistribution : resourceUtilization}>
                <CartesianGrid stroke="#293B52" vertical={false} />
                <XAxis
                  dataKey={stateDistribution.length > 1 ? 'code' : 'name'}
                  tick={{ fill: '#A7B4C7', fontSize: 11 }}
                  stroke="#293B52"
                />
                <YAxis allowDecimals={false} tick={{ fill: '#A7B4C7', fontSize: 11 }} stroke="#293B52" />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar
                  dataKey={stateDistribution.length > 1 ? 'events' : 'allocatedPct'}
                  name={stateDistribution.length > 1 ? 'Events' : 'Allocated %'}
                  fill="#38BDF8"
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
