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
    <div className="min-h-full bg-[#F1F5F8] p-4 text-[#172B3D] sm:p-6">
      <div className="mx-auto max-w-4xl space-y-5">
        <AuthorityPageHeader
          eyebrow="WORKSPACE PREFERENCES"
          title="System Configuration & Access Control"
          subtitle="Role-based authority controls, ingestion thresholds & regional scope defaults"
          regionCode={region.code}
          regionName={region.name}
        />

        <AuthoritySurface className="p-5 space-y-4 text-[12px]">
          <div className="border-b border-[#E4EBF1] pb-2.5 font-display text-[14px] font-semibold text-[#172B3D]">
            Operational Role (TC-11 Access Guard)
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setUserRole('AUTHORITY_COORDINATOR')}
              className={cn(
                'flex items-start gap-3 rounded-[12px] border p-4 text-left transition-colors',
                userRole === 'AUTHORITY_COORDINATOR'
                  ? 'border-[#168A96] bg-[#E8F3F4]/60'
                  : 'border-[#D5E0E8] bg-[#F1F5F8] hover:border-[#168A96]/60'
              )}
            >
              <ShieldCheck className="h-5 w-5 shrink-0 text-[#168A96]" />
              <div>
                <div className="font-display text-[14px] font-semibold text-[#172B3D]">
                  Authority Coordinator
                </div>
                <p className="mt-1 text-[12px] text-[#63778A]">
                  Permitted to verify incidents, transition SOS status, assign rescue teams, and inspect
                  unredacted reporter tags.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setUserRole('CITIZEN')}
              className={cn(
                'flex items-start gap-3 rounded-[12px] border p-4 text-left transition-colors',
                userRole === 'CITIZEN'
                  ? 'border-[#329779] bg-[#E8F4EF]/70'
                  : 'border-[#D5E0E8] bg-[#F1F5F8] hover:border-[#329779]/60'
              )}
            >
              <User className="h-5 w-5 shrink-0 text-[#329779]" />
              <div>
                <div className="font-display text-[14px] font-semibold text-[#172B3D]">
                  Citizen Interface Mode
                </div>
                <p className="mt-1 text-[12px] text-[#63778A]">
                  View public alerts, compute evacuation routes, submit SOS/incident reports; authority
                  dispatch actions locked.
                </p>
              </div>
            </button>
          </div>
        </AuthoritySurface>

        <AuthoritySurface className="p-5 space-y-4 text-[12px]">
          <div className="border-b border-[#E4EBF1] pb-2.5 font-display text-[14px] font-semibold text-[#172B3D]">
            Telemetry Freshness &amp; Scope
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="text-[11px] font-semibold text-[#63778A]">
                Auto-Poll Interval (seconds)
              </label>
              <input
                type="number"
                value={refreshSeconds}
                onChange={(e) => setRefreshSeconds(e.target.value)}
                className="mt-1.5 h-9 w-full rounded-[8px] border border-[#D5E0E8] bg-white px-3 font-mono-tabular text-[#172B3D] focus:border-[#168A96] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-[#63778A]">
                Stale-Data Flag Threshold (minutes)
              </label>
              <input
                type="number"
                value={staleThresholdMin}
                onChange={(e) => setStaleThresholdMin(e.target.value)}
                className="mt-1.5 h-9 w-full rounded-[8px] border border-[#D5E0E8] bg-white px-3 font-mono-tabular text-[#172B3D] focus:border-[#168A96] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E4EBF1] pt-3">
            <div className="text-[12px] text-[#63778A]">
              Current Scope:{' '}
              <strong className="font-mono-tabular text-[#168A96]">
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
            <div className="font-mono-tabular text-[12px] font-semibold text-[#329779]">
              Preferences applied in browser session. API credentials remain isolated from frontend bundle.
            </div>
          )}
        </AuthoritySurface>
      </div>
    </div>
  );
};
