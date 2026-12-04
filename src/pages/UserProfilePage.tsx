import React from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, ShieldCheck, User } from 'lucide-react';
import { useAegis } from '@/context/AegisContext';
import { useAuth } from '@/context/AuthContext';
import { AuthorityPageHeader, AuthoritySurface } from '@/components/authority/AuthorityPrimitives';
import { RegionCodeChip } from '@/components/ui/InstrumentPrimitives';

export const UserProfilePage: React.FC = () => {
  const { userRole, region } = useAegis();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-full bg-[#F1F5F8] p-4 text-[#172B3D] sm:p-6">
      <div className="mx-auto max-w-3xl space-y-5">
        <AuthorityPageHeader
          eyebrow="IDENTITY & CLEARANCE"
          title="Operator & Access Profile"
          subtitle="Verified server session, institutional clearance & privacy safeguards"
          regionCode={region.code}
          regionName={region.name}
        />

        <AuthoritySurface className="p-5 space-y-4 text-[12px]">
          <div className="border-b border-[#E4EBF1] pb-2.5 font-display text-[14px] font-semibold text-[#172B3D]">
            Authenticated Session Identity
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 items-center justify-center rounded-[10px] border border-[#168A96]/25 bg-[#E8F3F4]">
                {userRole === 'AUTHORITY_COORDINATOR' ? (
                  <ShieldCheck className="h-5 w-5 text-[#168A96]" />
                ) : (
                  <User className="h-5 w-5 text-[#329779]" />
                )}
              </div>
              <div>
                <div className="font-display text-[15px] font-semibold text-[#172B3D]">
                  {user?.fullName || 'Verified Authority Coordinator'}
                </div>
                <div className="text-[11px] text-[#63778A]">
                  {user?.email}
                  {user?.department ? ` · ${user.department}` : ''}
                  {user?.employeeId ? ` · ID: ${user.employeeId}` : ''}
                </div>
                <div className="mt-1.5 flex items-center gap-2 font-mono-tabular text-[11px] text-[#63778A]">
                  <span>Active Scope:</span>
                  <RegionCodeChip code={region.code} name={region.name} />
                  <span className="rounded-[6px] border border-[#BCE2D3] bg-[#E8F4EF] px-2 py-0.5 text-[10px] font-semibold text-[#329779]">
                    CLEARANCE: {user?.role || 'AUTHORITY'}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={async () => {
                await logout();
                navigate('/auth');
              }}
              className="aegis-btn-danger inline-flex items-center gap-1.5 px-3.5 py-2 text-[12px]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 pt-2 font-mono-tabular text-[11px] sm:grid-cols-2">
            <div className="rounded-[10px] border border-[#D5E0E8] bg-[#F1F5F8] p-3">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-[#8293A3]">
                Verify &amp; Assign Incidents
              </div>
              <div
                className={
                  userRole === 'AUTHORITY_COORDINATOR'
                    ? 'mt-1 font-semibold text-[#329779]'
                    : 'mt-1 font-semibold text-[#D45C61]'
                }
              >
                {userRole === 'AUTHORITY_COORDINATOR' ? 'PERMITTED' : 'DENIED (AUTHORITY ONLY)'}
              </div>
            </div>
            <div className="rounded-[10px] border border-[#D5E0E8] bg-[#F1F5F8] p-3">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-[#8293A3]">
                View Unredacted Reporter Tags
              </div>
              <div
                className={
                  userRole === 'AUTHORITY_COORDINATOR'
                    ? 'mt-1 font-semibold text-[#329779]'
                    : 'mt-1 font-semibold text-[#D45C61]'
                }
              >
                {userRole === 'AUTHORITY_COORDINATOR' ? 'PERMITTED' : 'REDACTED FOR PRIVACY'}
              </div>
            </div>
            <div className="rounded-[10px] border border-[#D5E0E8] bg-[#F1F5F8] p-3">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-[#8293A3]">
                Submit Citizen SOS / Reports
              </div>
              <div className="mt-1 font-semibold text-[#329779]">PERMITTED</div>
            </div>
            <div className="rounded-[10px] border border-[#D5E0E8] bg-[#F1F5F8] p-3">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-[#8293A3]">
                Compute Candidate Evacuation Routes
              </div>
              <div className="mt-1 font-semibold text-[#329779]">PERMITTED</div>
            </div>
          </div>
        </AuthoritySurface>
      </div>
    </div>
  );
};
