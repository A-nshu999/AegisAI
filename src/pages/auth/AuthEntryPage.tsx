import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  Check,
  Lock,
  MapPin,
  Radio,
  Satellite,
  Shield,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { AuthLayoutShell } from '@/components/auth/AuthLayoutShell';
import { useAuth } from '@/context/AuthContext';

export const AuthEntryPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, isAuthority, logout } = useAuth();

  return (
    <AuthLayoutShell
      backTo="/"
      backLabel="Back to Overview"
      rightAction={
        isAuthenticated ? (
          <button
            type="button"
            onClick={() => navigate(isAuthority ? '/command' : '/citizen')}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-[#A8C9C2] px-3.5 py-2 text-[12px] font-semibold text-[#101B24] hover:bg-[#D5E2DC]"
          >
            <span>Open {isAuthority ? 'Command Center' : 'Citizen Portal'}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        ) : undefined
      }
    >
      <div className="mx-auto w-full max-w-6xl space-y-8">
        {/* Hero Intro */}
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#A8C9C2]/30 bg-[#20343B] px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A8C9C2]">
            <span>28 States &amp; 8 Union Territories · Role-Based Access</span>
          </div>
          <h1 className="mt-4 font-display text-[32px] font-bold leading-[1.12] tracking-[-0.02em] text-[#F3F0E8] sm:text-[44px]">
            One Platform. Every Response.
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-[#AAB9B6] sm:text-[16px]">
            Intelligent disaster awareness and coordinated emergency response for a safer tomorrow.
          </p>

          {isAuthenticated && user && (
            <div className="mt-5 inline-flex flex-wrap items-center justify-center gap-3 rounded-2xl border border-[#A8C9C2]/30 bg-[#20343B]/80 px-4 py-2.5 text-[12px]">
              <span className="text-[#D5E2DC]">
                Signed in as <strong className="text-[#F3F0E8]">{user.fullName}</strong> (
                <span className="font-mono-tabular text-[#A8C9C2]">{user.role}</span>)
              </span>
              <button
                type="button"
                onClick={() => navigate(isAuthority ? '/command' : '/citizen')}
                className="rounded-lg bg-[#A8C9C2] px-2.5 py-1 font-semibold text-[#101B24] hover:bg-[#D5E2DC]"
              >
                Continue Session
              </button>
              <button
                type="button"
                onClick={() => void logout()}
                className="rounded-lg border border-[#D68B55]/45 px-2.5 py-1 font-medium text-[#D68B55] hover:bg-[#D68B55]/10"
              >
                Sign Out
              </button>
            </div>
          )}
        </div>

        {/* Role Selection Access Cards */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
          {/* CARD 1 — CITIZEN PORTAL */}
          <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#D5E2DC]/40 bg-[#F3F0E8] text-[#17252B] shadow-2xl transition-transform duration-300 hover:-translate-y-1">
            {/* Editorial Visual */}
            <div className="relative h-52 overflow-hidden bg-[#20343B]">
              <img
                src="/assets/disaster-response/ndrf-cyclone-evacuation.jpg"
                alt="NDRF rescue team helping flood-affected citizens into safe evacuation boats"
                className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-[#101B24]/55" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5 text-[#F3F0E8]">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D68B55] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#101B24]">
                    <Shield className="h-3 w-3" />
                    Public &amp; Community Access
                  </span>
                  <h2 className="mt-2 font-display text-[24px] font-bold tracking-tight">
                    Citizen Portal
                  </h2>
                </div>
                <span className="hidden rounded-lg border border-[#F3F0E8]/25 bg-[#101B24]/70 px-2.5 py-1 font-mono-tabular text-[10px] text-[#D5E2DC] sm:inline-block">
                  Open Registration
                </span>
              </div>
            </div>

            {/* Body */}
            <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
              <div>
                <p className="font-display text-[15px] font-semibold text-[#20343B]">
                  Stay informed. Stay protected.
                </p>
                <p className="mt-2 text-[13px] leading-relaxed text-[#17252B]/80">
                  Access real-time disaster alerts, report emergencies, receive evacuation guidance
                  and stay connected with emergency response services.
                </p>

                <ul className="mt-5 grid grid-cols-1 gap-2.5 border-t border-[#17252B]/10 pt-4 text-[13px] text-[#17252B]/85 sm:grid-cols-2">
                  {[
                    { icon: Bell, text: 'Live disaster alerts' },
                    { icon: Shield, text: 'Emergency SOS assistance' },
                    { icon: Radio, text: 'Incident reporting' },
                    { icon: MapPin, text: 'Safe evacuation guidance' },
                    { icon: Check, text: 'Nearby shelters & resources' },
                  ].map((item) => (
                    <li key={item.text} className="flex items-center gap-2">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#D5E2DC] text-[#20343B]">
                        <item.icon className="h-3 w-3" />
                      </span>
                      <span>{item.text}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 space-y-3 border-t border-[#17252B]/10 pt-5">
                <button
                  type="button"
                  onClick={() => navigate('/auth/citizen/login')}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#20343B] px-5 py-3.5 text-[14px] font-semibold text-[#F3F0E8] transition-colors hover:bg-[#101B24]"
                >
                  <span>Continue as Citizen</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <div className="flex items-center justify-between text-[12px] text-[#17252B]/70">
                  <span>First time here?</span>
                  <Link
                    to="/auth/citizen/signup"
                    className="font-semibold text-[#20343B] underline-offset-4 hover:underline"
                  >
                    Create Citizen Account
                  </Link>
                </div>
              </div>
            </div>
          </article>

          {/* CARD 2 — AUTHORITY PORTAL */}
          <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#A8C9C2]/25 bg-[#20343B] text-[#F3F0E8] shadow-2xl transition-transform duration-300 hover:-translate-y-1">
            {/* Editorial Visual */}
            <div className="relative h-52 overflow-hidden bg-[#101B24]">
              <img
                src="/assets/disaster-response/command-mission-control.jpg"
                alt="Operations analysts monitoring live multi-screen telemetry inside a command room"
                className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-[#101B24]/65" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D68B55]/60 bg-[#101B24]/90 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#D68B55]">
                    <Lock className="h-3 w-3" />
                    Restricted Clearance · EOC
                  </span>
                  <h2 className="mt-2 font-display text-[24px] font-bold tracking-tight text-[#F3F0E8]">
                    Authority Portal
                  </h2>
                </div>
                <span className="hidden rounded-lg border border-[#A8C9C2]/35 bg-[#101B24]/80 px-2.5 py-1 font-mono-tabular text-[10px] text-[#A8C9C2] sm:inline-block">
                  Operator Sign In &amp; Sign Up
                </span>
              </div>
            </div>

            {/* Body */}
            <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
              <div>
                <p className="font-display text-[15px] font-semibold text-[#A8C9C2]">
                  Command with clarity. Respond with speed.
                </p>
                <p className="mt-2 text-[13px] leading-relaxed text-[#D5E2DC]">
                  Access operational disaster monitoring, incident verification, AI risk analysis,
                  rescue coordination and emergency decision intelligence.
                </p>

                <ul className="mt-5 grid grid-cols-1 gap-2.5 border-t border-[#A8C9C2]/15 pt-4 text-[13px] text-[#D5E2DC] sm:grid-cols-2">
                  {[
                    { icon: ShieldCheck, text: 'Multi-agent intelligence dashboard' },
                    { icon: Check, text: 'Incident verification queue' },
                    { icon: Truck, text: 'Emergency resource dispatch' },
                    { icon: MapPin, text: 'Evacuation route command' },
                    { icon: Satellite, text: 'Satellite monitoring & analytics' },
                  ].map((item) => (
                    <li key={item.text} className="flex items-center gap-2">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#101B24] text-[#A8C9C2]">
                        <item.icon className="h-3 w-3" />
                      </span>
                      <span>{item.text}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 space-y-3 border-t border-[#A8C9C2]/15 pt-5">
                <button
                  type="button"
                  onClick={() => navigate('/auth/authority/login')}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#A8C9C2] px-5 py-3.5 text-[14px] font-semibold text-[#101B24] transition-colors hover:bg-[#D5E2DC]"
                >
                  <span>Sign in as Authority</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <div className="flex items-center justify-between text-[12px] text-[#AAB9B6]">
                  <span>New agency coordinator?</span>
                  <Link
                    to="/auth/authority/signup"
                    className="font-semibold text-[#D68B55] underline-offset-4 hover:underline"
                  >
                    Create Authority Account
                  </Link>
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    </AuthLayoutShell>
  );
};
