import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, AlertTriangle, Flame, Radio, Truck, type LucideIcon } from 'lucide-react';
import { useAegis } from '@/context/AegisContext';

interface KpiItem {
  label: string;
  value: number;
  context: string;
  icon: LucideIcon;
  accent: string;
  tintBg: string;
  route: string;
  criticalPulse?: boolean;
}

/**
 * Authority KPI Cards — Pure white elevated cards with restrained semantic
 * top accents, tinted icon wells, dark navy telemetry values, and muted context:
 *  - Active Disasters -> Arctic Teal (#168A96)
 *  - Critical Risk Zones -> Amber (#D69A3B)
 *  - Active SOS -> Coral Red (#D45C61)
 *  - Active Incidents -> Ocean Blue (#3678B8)
 *  - Available Rescue Teams -> Emerald (#329779)
 */
export const KpiInstrumentStrip: React.FC = () => {
  const { filteredEvents, riskZones, sosRequests, incidents, rescueTeams } = useAegis();
  const navigate = useNavigate();

  const activeDisasters = filteredEvents.filter((e) => e.status === 'ACTIVE').length;
  const criticalRiskZones = riskZones.filter((z) => z.riskLevel === 'CRITICAL').length;
  const activeSos = sosRequests.filter((s) => s.status !== 'RESOLVED').length;
  const criticalSos = sosRequests.filter(
    (s) => s.severity === 'CRITICAL' && s.status !== 'RESOLVED'
  ).length;
  const activeIncidents = incidents.filter((i) => i.status !== 'RESOLVED').length;
  const availableTeams = rescueTeams.filter((t) => t.availability === 'AVAILABLE').length;

  const items: KpiItem[] = [
    {
      label: 'Active Disasters',
      value: activeDisasters,
      context: `${filteredEvents.filter((e) => e.dataClass === 'LIVE').length} live · ${filteredEvents.length} indexed`,
      icon: Flame,
      accent: '#168A96',
      tintBg: '#E8F3F4',
      route: '/events',
    },
    {
      label: 'Critical Risk Zones',
      value: criticalRiskZones,
      context: `${riskZones.length} assessed corridors`,
      icon: Activity,
      accent: '#D69A3B',
      tintBg: '#FBF3E5',
      route: '/risk',
    },
    {
      label: 'Active SOS',
      value: activeSos,
      context: `${criticalSos} critical priority`,
      icon: Radio,
      accent: '#D45C61',
      tintBg: '#FCEBEC',
      route: '/sos',
      criticalPulse: criticalSos > 0,
    },
    {
      label: 'Active Incidents',
      value: activeIncidents,
      context: `${incidents.filter((i) => i.verificationStatus === 'VERIFIED').length} verified workflows`,
      icon: AlertTriangle,
      accent: '#3678B8',
      tintBg: '#EDF3FA',
      route: '/incidents',
    },
    {
      label: 'Available Rescue Teams',
      value: availableTeams,
      context: `${rescueTeams.length} units registered`,
      icon: Truck,
      accent: '#329779',
      tintBg: '#E8F4EF',
      route: '/teams',
    },
  ];

  return (
    <div
      role="region"
      aria-label="Authority KPI Summary"
      className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5"
    >
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.label}
            type="button"
            onClick={() => navigate(item.route)}
            className="group relative flex flex-col justify-between overflow-hidden rounded-[12px] border border-[#D5E0E8] bg-white px-4 py-3.5 text-left shadow-[0_1px_2px_rgba(23,43,61,0.04)] transition-all hover:border-[#168A96]/45 hover:shadow-[0_4px_12px_rgba(23,43,61,0.06)]"
          >
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[2.5px]"
              style={{
                backgroundColor: item.accent,
                opacity: item.criticalPulse ? 1 : 0.72,
              }}
            />

            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#63778A]">
                {item.label}
              </span>
              <span
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px]"
                style={{ backgroundColor: item.tintBg }}
              >
                <Icon className="h-3.5 w-3.5" strokeWidth={1.8} style={{ color: item.accent }} />
              </span>
            </div>

            <div className="mt-2.5 flex items-baseline justify-between gap-2">
              <span className="font-mono-tabular text-[28px] font-semibold leading-none tracking-[-0.02em] text-[#172B3D]">
                {String(item.value).padStart(2, '0')}
              </span>
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: item.accent, opacity: 0.85 }}
              />
            </div>

            <div className="mt-2 truncate text-[11px] text-[#8293A3]">{item.context}</div>
          </button>
        );
      })}
    </div>
  );
};
