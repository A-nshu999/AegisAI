import React from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, MapPin, ShieldAlert } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { AegisLogo } from '@/components/brand/AegisLogo';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole: 'AUTHORITY' | 'CITIZEN';
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, requiredRole }) => {
  const { isAuthenticated, isAuthority, loading, user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#080D12] px-4 text-[#F2F5F7]">
        <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#101820] p-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center">
            <AegisLogo size={44} tone="dark" className="animate-pulse" />
          </div>
          <p className="mt-4 font-display text-[15px] font-semibold">
            Verifying Session Clearance
          </p>
          <p className="mt-1 text-[12px] text-[#AAB9B6]">
            Checking encrypted operator session...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    const loginRoute =
      requiredRole === 'AUTHORITY' ? '/auth/authority/login' : '/auth/citizen/login';
    return (
      <Navigate
        to={loginRoute}
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  }

  if (requiredRole === 'AUTHORITY' && !isAuthority) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#101B24] px-4 text-[#F3F0E8]">
        <div className="w-full max-w-lg rounded-2xl border border-[#D68B55]/40 bg-[#20343B] p-7 shadow-2xl">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#D68B55]/50 bg-[#101B24] text-[#D68B55]">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <span className="font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-[#D68B55]">
                Access Restricted · Role Mismatch
              </span>
              <h1 className="mt-1 font-display text-[20px] font-bold text-[#F3F0E8]">
                Authority Clearance Required
              </h1>
              <p className="mt-2 text-[13px] leading-relaxed text-[#D5E2DC]">
                You are currently signed in as <strong className="text-[#F3F0E8]">{user?.email}</strong>{' '}
                with <strong className="text-[#A8C9C2]">Citizen</strong> portal privileges. Command
                Center workflows, dispatch controls, and responder feeds are reserved for verified
                emergency authorities.
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#A8C9C2]/15 pt-5">
            <Link
              to="/citizen"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#A8C9C2] px-4 py-2.5 text-[12px] font-semibold text-[#101B24] hover:bg-[#D5E2DC]"
            >
              Go to Citizen Portal
            </Link>
            <Link
              to="/explore"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#A8C9C2]/30 bg-[#101B24] px-4 py-2.5 text-[12px] font-medium text-[#D5E2DC] hover:text-[#F3F0E8]"
            >
              <MapPin className="h-3.5 w-3.5" />
              Public Disaster Map
            </Link>
            <button
              type="button"
              onClick={async () => {
                await logout();
                navigate('/auth/authority/login', {
                  state: { from: `${location.pathname}${location.search}` },
                });
              }}
              className="ml-auto inline-flex items-center gap-1.5 rounded-xl border border-[#D68B55]/45 px-3.5 py-2.5 text-[12px] font-semibold text-[#D68B55] hover:bg-[#D68B55]/10"
            >
              <LogOut className="h-3.5 w-3.5" />
              Switch to Authority Sign In
            </button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
