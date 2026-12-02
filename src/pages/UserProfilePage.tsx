import React from 'react';
import { ShieldCheck, User } from 'lucide-react';
import { useAegis } from '@/context/AegisContext';
import { AuthorityPageHeader, AuthoritySurface } from '@/components/authority/AuthorityPrimitives';
import { RegionCodeChip } from '@/components/ui/InstrumentPrimitives';

export const UserProfilePage: React.FC = () => {
  const { userRole, setUserRole, region } = useAegis();

  return (
    <div className="min-h-full bg-[#0B1220] p-4 text-[#F8FAFC] sm:p-6">
      <div className="mx-auto max-w-3xl space-y-5">
        <AuthorityPageHeader
          title="Operator & Access Profile"
          subtitle="Active session context, operational permissions & privacy safeguards"
          regionCode={region.code}
          regionName={region.name}
        />

        <AuthoritySurface className="p-5 space-y-4 text-[12px]">
          <div className="border-b border-[#293B52] pb-2.5 font-display text-[14px] font-semibold text-[#F8FAFC]">
            Session Identity
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#38BDF8]/40 bg-[#111C2E]">
                {userRole === 'AUTHORITY_COORDINATOR' ? (
                  <ShieldCheck className="h-5 w-5 text-[#38BDF8]" />
                ) : (
                  <User className="h-5 w-5 text-[#2DD4BF]" />
                )}
              </div>
              <div>
                <div className="font-display text-[15px] font-semibold text-[#F8FAFC]">
                  {userRole === 'AUTHORITY_COORDINATOR'
                    ? 'EOC Operations Coordinator (OPS-01)'
                    : 'Citizen Public Portal User'}
                </div>
                <div className="mt-1 flex items-center gap-2 font-mono-tabular text-[11px] text-[#A7B4C7]">
                  <span>Active Scope:</span>
                  <RegionCodeChip code={region.code} name={region.name} />
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                setUserRole(userRole === 'AUTHORITY_COORDINATOR' ? 'CITIZEN' : 'AUTHORITY_COORDINATOR')
              }
              className="aegis-btn-secondary px-3.5 py-2 text-[12px]"
            >
              Switch to {userRole === 'AUTHORITY_COORDINATOR' ? 'Citizen Mode' : 'Authority Mode'}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 pt-2 font-mono-tabular text-[11px] sm:grid-cols-2">
            <div className="rounded-lg border border-[#293B52] bg-[#111C2E] p-3">
              <div className="text-[10px] uppercase tracking-wider text-[#7C8BA1]">
                Verify &amp; Assign Incidents
              </div>
              <div
                className={
                  userRole === 'AUTHORITY_COORDINATOR'
                    ? 'mt-1 font-semibold text-[#22C55E]'
                    : 'mt-1 font-semibold text-[#EF4444]'
                }
              >
                {userRole === 'AUTHORITY_COORDINATOR' ? 'PERMITTED' : 'DENIED (AUTHORITY ONLY)'}
              </div>
            </div>
            <div className="rounded-lg border border-[#293B52] bg-[#111C2E] p-3">
              <div className="text-[10px] uppercase tracking-wider text-[#7C8BA1]">
                View Unredacted Reporter Tags
              </div>
              <div
                className={
                  userRole === 'AUTHORITY_COORDINATOR'
                    ? 'mt-1 font-semibold text-[#22C55E]'
                    : 'mt-1 font-semibold text-[#EF4444]'
                }
              >
                {userRole === 'AUTHORITY_COORDINATOR' ? 'PERMITTED' : 'REDACTED FOR PRIVACY'}
              </div>
            </div>
            <div className="rounded-lg border border-[#293B52] bg-[#111C2E] p-3">
              <div className="text-[10px] uppercase tracking-wider text-[#7C8BA1]">
                Submit Citizen SOS / Reports
              </div>
              <div className="mt-1 font-semibold text-[#22C55E]">PERMITTED</div>
            </div>
            <div className="rounded-lg border border-[#293B52] bg-[#111C2E] p-3">
              <div className="text-[10px] uppercase tracking-wider text-[#7C8BA1]">
                Compute Candidate Evacuation Routes
              </div>
              <div className="mt-1 font-semibold text-[#22C55E]">PERMITTED</div>
            </div>
          </div>
        </AuthoritySurface>
      </div>
    </div>
  );
};
