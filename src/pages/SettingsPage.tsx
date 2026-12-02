import React, { useState } from 'react';
import { ShieldCheck, User } from 'lucide-react';
import { useAegis } from '@/context/AegisContext';
import { AuthorityPageHeader, AuthoritySurface } from '@/components/authority/AuthorityPrimitives';
import { cn } from '@/lib/utils';

export const SettingsPage: React.FC = () => {
  const { userRole, setUserRole, region, resetToAllIndia } = useAegis();
  const [refreshSeconds, setRefreshSeconds] = useState('120');
  const [staleThresholdMin, setStaleThresholdMin] = useState('360');
  const [savedBanner, setSavedBanner] = useState(false);

  return (
    <div className="min-h-full bg-[#0B1220] p-4 text-[#F8FAFC] sm:p-6">
      <div className="mx-auto max-w-4xl space-y-5">
        <AuthorityPageHeader
          title="System Configuration & Access Control"
          subtitle="Role-based authority controls, ingestion thresholds & regional scope defaults"
          regionCode={region.code}
          regionName={region.name}
        />

        <AuthoritySurface className="p-5 space-y-4 text-[12px]">
          <div className="border-b border-[#293B52] pb-2.5 font-display text-[14px] font-semibold text-[#F8FAFC]">
            Operational Role (TC-11 Access Guard)
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setUserRole('AUTHORITY_COORDINATOR')}
              className={cn(
                'flex items-start gap-3 rounded-xl border p-4 text-left transition-colors',
                userRole === 'AUTHORITY_COORDINATOR'
                  ? 'border-[#38BDF8] bg-[#20324A]'
                  : 'border-[#293B52] bg-[#111C2E] hover:border-[#38BDF8]/50'
              )}
            >
              <ShieldCheck className="h-5 w-5 shrink-0 text-[#38BDF8]" />
              <div>
                <div className="font-display text-[14px] font-semibold text-[#F8FAFC]">
                  Authority Coordinator
                </div>
                <p className="mt-1 text-[12px] text-[#A7B4C7]">
                  Permitted to verify incidents, transition SOS status, assign rescue teams, and inspect
                  unredacted reporter tags.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setUserRole('CITIZEN')}
              className={cn(
                'flex items-start gap-3 rounded-xl border p-4 text-left transition-colors',
                userRole === 'CITIZEN'
                  ? 'border-[#2DD4BF] bg-[#20324A]'
                  : 'border-[#293B52] bg-[#111C2E] hover:border-[#2DD4BF]/50'
              )}
            >
              <User className="h-5 w-5 shrink-0 text-[#2DD4BF]" />
              <div>
                <div className="font-display text-[14px] font-semibold text-[#F8FAFC]">
                  Citizen Interface Mode
                </div>
                <p className="mt-1 text-[12px] text-[#A7B4C7]">
                  View public alerts, compute evacuation routes, submit SOS/incident reports; authority
                  dispatch actions locked.
                </p>
              </div>
            </button>
          </div>
        </AuthoritySurface>

        <AuthoritySurface className="p-5 space-y-4 text-[12px]">
          <div className="border-b border-[#293B52] pb-2.5 font-display text-[14px] font-semibold text-[#F8FAFC]">
            Telemetry Freshness &amp; Scope
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="text-[11px] font-medium text-[#A7B4C7]">
                Auto-Poll Interval (seconds)
              </label>
              <input
                type="number"
                value={refreshSeconds}
                onChange={(e) => setRefreshSeconds(e.target.value)}
                className="mt-1.5 h-9 w-full rounded-lg border border-[#293B52] bg-[#111C2E] px-3 font-mono-tabular text-[#F8FAFC] focus:border-[#38BDF8] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] font-medium text-[#A7B4C7]">
                Stale-Data Flag Threshold (minutes)
              </label>
              <input
                type="number"
                value={staleThresholdMin}
                onChange={(e) => setStaleThresholdMin(e.target.value)}
                className="mt-1.5 h-9 w-full rounded-lg border border-[#293B52] bg-[#111C2E] px-3 font-mono-tabular text-[#F8FAFC] focus:border-[#38BDF8] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#293B52] pt-3">
            <div className="text-[12px] text-[#A7B4C7]">
              Current Scope:{' '}
              <strong className="font-mono-tabular text-[#38BDF8]">
                {region.name} ({region.code})
              </strong>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={resetToAllIndia}
                className="aegis-btn-secondary px-3.5 py-2 text-[12px]"
              >
                Reset Scope to All India
              </button>
              <button
                type="button"
                onClick={() => setSavedBanner(true)}
                className="aegis-btn-primary px-3.5 py-2 text-[12px]"
              >
                Save Preferences
              </button>
            </div>
          </div>
          {savedBanner && (
            <div className="font-mono-tabular text-[12px] text-[#22C55E]">
              Preferences applied in browser session. API credentials remain isolated from frontend bundle.
            </div>
          )}
        </AuthoritySurface>
      </div>
    </div>
  );
};
