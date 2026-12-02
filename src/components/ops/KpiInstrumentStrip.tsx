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
  route: string;
}

export const KpiInstrumentStrip: React.FC = () => {
  const { filteredEvents, riskZones, sosRequests, incidents, rescueTeams } = useAegis();
  const navigate = useNavigate();

  const activeDisasters = filteredEvents.filter((e) => e.status === 'ACTIVE').length;
  const criticalRiskZones = riskZones.filter((z) => z.riskLevel === 'CRITICAL').length;
  const activeSos = sosRequests.filter((s) => s.status !== 'RESOLVED').length;
  const activeIncidents = incidents.filter((i) => i.status !== 'RESOLVED').length;
  const availableTeams = rescueTeams.filter((t) => t.availability === 'AVAILABLE').length;

  const items: KpiItem[] = [
    {
      label: 'Active Disasters',
      value: activeDisasters,
      context: `${filteredEvents.filter((e) => e.dataClass === 'LIVE').length} live feeds · ${filteredEvents.length} total`,
      icon: Flame,
      accent: '#FB923C',
      route: '/events',
    },
    {
      label: 'Critical Risk Zones',
      value: criticalRiskZones,
      context: `${riskZones.length} assessed zones`,
      icon: Activity,
      accent: '#EF4444',
      route: '/risk',
    },
    {
      label: 'Active SOS',
      value: activeSos,
      context: `${sosRequests.filter((s) => s.severity === 'CRITICAL' && s.status !== 'RESOLVED').length} critical priority`,
      icon: Radio,
      accent: '#F87171',
      route: '/sos',
    },
    {
      label: 'Active Incidents',
      value: activeIncidents,
      context: `${incidents.filter((i) => i.verificationStatus === 'VERIFIED').length} verified reports`,
      icon: AlertTriangle,
      accent: '#FBBF24',
      route: '/incidents',
    },
    {
      label: 'Available Rescue Teams',
      value: availableTeams,
      context: `${rescueTeams.length} total units indexed`,
      icon: Truck,
      accent: '#2DD4BF',
      route: '/teams',
    },
  ];

  return (
    <div
      role="region"
      aria-label="Authority KPI Summary"
      className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5"
    >
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.label}
            type="button"
            onClick={() => navigate(item.route)}
            className="aegis-panel group flex flex-col justify-between p-4 text-left transition-colors hover:border-[#38BDF8] hover:bg-[#20324A]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-medium text-[#A7B4C7] group-hover:text-[#F8FAFC]">
                {item.label}
              </span>
              <div
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#293B52] bg-[#111C2E]"
                style={{ color: item.accent }}
              >
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-2 font-display text-[28px] font-bold leading-none text-[#F8FAFC]">
              {String(item.value).padStart(2, '0')}
            </div>
            <div className="mt-2 text-[11px] text-[#A7B4C7]">{item.context}</div>
          </button>
        );
      })}
    </div>
  );
};
