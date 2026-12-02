import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, BookOpen, MapPin, ShieldAlert } from 'lucide-react';
import { ALL_INDIA_REGION, INDIAN_REGIONS } from '@/config/regions';
import { useAegis } from '@/context/AegisContext';
import { APPROVED_GUIDANCE_KB } from '@/services/ragKnowledgeBase';
import { IndiaDisasterMap } from '@/components/map/IndiaDisasterMap';
import { HazardGlyph } from '@/components/ui/HazardGlyph';
import { DataClassBadge, SeverityTag } from '@/components/ui/InstrumentPrimitives';
import { formatTimestampCompact } from '@/lib/utils';

export const PublicExplorerPage: React.FC = () => {
  const { region, setRegionId, resetToAllIndia, filteredEvents, riskZones, facilities } = useAegis();

  const scopedRisk = useMemo(
    () =>
      region.id === ALL_INDIA_REGION.id
        ? riskZones
        : riskZones.filter((r) => r.regionId === region.id),
    [riskZones, region.id]
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#172033]">
      <header className="sticky top-0 z-[1400] border-b border-[#E2E8F0] bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1.5 text-[12px] font-medium text-[#172033] hover:border-[#1769AA]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Home</span>
            </Link>
            <h1 className="font-display text-[17px] font-bold text-[#172033]">
              Public Disaster Explorer
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label="Filter State or Union Territory"
              value={region.id}
              onChange={(e) => setRegionId(e.target.value)}
              className="h-9 rounded-lg border border-[#CBD5E1] bg-white px-3 text-[12px] font-medium text-[#172033]"
            >
              <option value={ALL_INDIA_REGION.id}>All India (IND)</option>
              {INDIAN_REGIONS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} ({r.code})
                </option>
              ))}
            </select>
            <Link to="/citizen" className="btn-citizen-primary px-3 py-1.5 text-[12px]">
              Citizen Portal
            </Link>
            <Link to="/command" className="btn-public-primary hidden sm:inline-block px-3 py-1.5 text-[12px]">
              Authority Portal
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        <div className="flex items-center gap-2 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-4 py-2.5 text-[12px] text-[#92400E]">
          <ShieldAlert className="h-4 w-4 shrink-0" />
          <span>
            Public Explorer combines live USGS/FIRMS feeds with explicitly labeled DEMO baseline records. In a real emergency, call <strong>112</strong>.
          </span>
        </div>

        <IndiaDisasterMap
          region={region}
          events={filteredEvents}
          riskZones={scopedRisk}
          facilities={facilities}
          onResetRegion={resetToAllIndia}
          heightClass="h-[460px]"
        />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 lg:col-span-7">
            <h2 className="font-display text-[17px] font-semibold text-[#172033]">
              Active &amp; Monitored Events ({filteredEvents.length})
            </h2>
            <div className="mt-3 divide-y divide-[#E2E8F0]">
              {filteredEvents.map((evt) => (
                <div key={evt.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <HazardGlyph category={evt.category} size={18} className="shrink-0" />
                    <div className="min-w-0">
                      <div className="truncate text-[13px] font-semibold text-[#172033]">{evt.title}</div>
                      <div className="flex items-center gap-1.5 text-[11px] text-[#64748B]">
                        <MapPin className="h-3 w-3" />
                        <span>{evt.locationName} ({evt.regionCode})</span>
                        <span>·</span>
                        <span>{formatTimestampCompact(evt.timestamp)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <DataClassBadge dataClass={evt.dataClass} />
                    <SeverityTag severity={evt.severity} compact />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 lg:col-span-5">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-[#0F9D91]" />
              <h2 className="font-display text-[17px] font-semibold text-[#172033]">
                Official Safety Guidance (NDMA / IMD)
              </h2>
            </div>
            <div className="mt-3 space-y-3">
              {APPROVED_GUIDANCE_KB.slice(0, 4).map((p) => (
                <div key={p.id} className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                  <div className="text-[13px] font-semibold text-[#172033]">{p.title}</div>
                  <p className="mt-1 text-[12px] text-[#64748B]">{p.content}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
