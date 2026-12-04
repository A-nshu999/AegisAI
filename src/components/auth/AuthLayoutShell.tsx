import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, X } from 'lucide-react';
import { AegisLogo } from '@/components/brand/AegisLogo';

interface AuthLayoutShellProps {
  children: React.ReactNode;
  backTo?: string;
  backLabel?: string;
  rightAction?: React.ReactNode;
}

type InfoModalType = 'privacy' | 'terms' | 'help' | null;

export const TopographicContours: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 1200 800"
    fill="none"
    preserveAspectRatio="xMidYMid slice"
    className={`pointer-events-none select-none ${className}`}
  >
    <path
      d="M-80 140C140 90 260 220 480 170C700 120 820 40 1060 95C1190 125 1260 80 1320 60"
      stroke="#A8C9C2"
      strokeOpacity="0.11"
      strokeWidth="1.2"
    />
    <path
      d="M-60 215C160 165 300 295 520 245C740 195 850 115 1090 170C1210 198 1280 155 1330 135"
      stroke="#A8C9C2"
      strokeOpacity="0.09"
      strokeWidth="1.1"
    />
    <path
      d="M-40 310C180 260 340 385 570 330C780 280 910 210 1140 260C1250 285 1300 250 1340 235"
      stroke="#A8C9C2"
      strokeOpacity="0.08"
      strokeWidth="1"
    />
    <path
      d="M-70 430C150 385 330 505 560 445C790 385 940 330 1170 380C1260 400 1310 380 1350 365"
      stroke="#A8C9C2"
      strokeOpacity="0.1"
      strokeWidth="1.1"
    />
    <path
      d="M-50 560C190 500 370 630 610 565C840 505 970 465 1190 510C1280 530 1320 515 1360 495"
      stroke="#A8C9C2"
      strokeOpacity="0.07"
      strokeWidth="1"
    />
    <path
      d="M-60 695C160 645 360 755 600 690C830 625 990 600 1230 640"
      stroke="#A8C9C2"
      strokeOpacity="0.09"
      strokeWidth="1"
    />
    <ellipse
      cx="960"
      cy="210"
      rx="165"
      ry="90"
      stroke="#A8C9C2"
      strokeOpacity="0.08"
      strokeWidth="1"
    />
    <ellipse
      cx="960"
      cy="210"
      rx="105"
      ry="52"
      stroke="#A8C9C2"
      strokeOpacity="0.1"
      strokeWidth="1"
    />
    <ellipse
      cx="240"
      cy="580"
      rx="185"
      ry="96"
      stroke="#D68B55"
      strokeOpacity="0.08"
      strokeWidth="1"
    />
  </svg>
);

export const AuthLayoutShell: React.FC<AuthLayoutShellProps> = ({
  children,
  backTo = '/',
  backLabel = 'Return to Home',
  rightAction,
}) => {
  const [activeModal, setActiveModal] = useState<InfoModalType>(null);

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-[#101B24] text-[#F3F0E8]">
      {/* Subtle topographic elevation layer (NO gradients) */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <TopographicContours className="h-full w-full motion-safe:animate-[pulse_16s_ease-in-out_infinite]" />
      </div>

      {/* Header */}
      <header className="relative z-20 mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-5 sm:px-8">
        <div className="flex items-center gap-4">
          <Link
            to="/"
            className="group flex items-center gap-2.5 focus:outline-none"
            aria-label="AegisAI Home"
          >
            <AegisLogo size={34} tone="dark" className="transition-transform group-hover:scale-[1.03]" />
            <div className="leading-tight">
              <span className="font-display text-[17px] font-bold tracking-tight text-[#F3F0E8]">
                AEGIS<span className="text-[#A8C9C2]">AI</span>
              </span>
              <span className="block text-[10px] font-medium uppercase tracking-[0.12em] text-[#AAB9B6]">
                India Disaster Intelligence
              </span>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-3">
          {rightAction}
          <Link
            to={backTo}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#20343B] bg-[#20343B]/70 px-3.5 py-2 text-[12px] font-medium text-[#D5E2DC] transition-colors hover:border-[#A8C9C2]/50 hover:text-[#F3F0E8]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{backLabel}</span>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex flex-1 flex-col justify-center px-4 py-4 sm:px-8 sm:py-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="relative z-20 mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-3 border-t border-[#20343B] px-4 py-5 text-[12px] text-[#AAB9B6] sm:flex-row sm:px-8">
        <div className="flex items-center gap-2 text-center sm:text-left">
          <span className="h-2 w-2 rounded-full bg-[#A8C9C2]" />
          <span>AegisAI · Autonomous Multi-Agent Disaster Intelligence &amp; Response</span>
        </div>
        <div className="flex items-center gap-5">
          <button
            type="button"
            onClick={() => setActiveModal('privacy')}
            className="transition-colors hover:text-[#F3F0E8]"
          >
            Privacy Policy
          </button>
          <button
            type="button"
            onClick={() => setActiveModal('terms')}
            className="transition-colors hover:text-[#F3F0E8]"
          >
            Terms
          </button>
          <button
            type="button"
            onClick={() => setActiveModal('help')}
            className="text-[#D68B55] transition-colors hover:text-[#F3F0E8]"
          >
            Help &amp; Helplines
          </button>
        </div>
      </footer>

      {/* Editorial Info Modal */}
      {activeModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#101B24]/80 p-4"
        >
          <div className="w-full max-w-lg rounded-2xl border border-[#A8C9C2]/25 bg-[#20343B] p-6 text-[#F3F0E8] shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-[#A8C9C2]/15 pb-3">
              <div>
                <h2 className="font-display text-[18px] font-semibold">
                  {activeModal === 'privacy' && 'Privacy & Data Stewardship Policy'}
                  {activeModal === 'terms' && 'Terms of Platform Access'}
                  {activeModal === 'help' && 'National Emergency Helplines & Access Support'}
                </h2>
                <p className="mt-0.5 text-[12px] text-[#AAB9B6]">
                  AegisAI Pan-India Disaster Intelligence Platform
                </p>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setActiveModal(null)}
                className="rounded-lg border border-[#A8C9C2]/20 p-1.5 text-[#AAB9B6] hover:text-[#F3F0E8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-[13px] leading-relaxed text-[#D5E2DC]">
              {activeModal === 'privacy' && (
                <>
                  <p>
                    Passwords are protected using salted cryptographic hashing (`scrypt`) and
                    never stored or transmitted in plaintext. Session tokens are stored in
                    HTTP-only cookies restricted to AegisAI origins.
                  </p>
                  <p>
                    Citizen SOS reports mask personal identifiers on public feeds while retaining
                    verification traceability for authorized disaster coordinators.
                  </p>
                </>
              )}
              {activeModal === 'terms' && (
                <>
                  <p>
                    Citizen accounts provide access to regional alerts, incident reporting, and
                    evacuation guidance. Authority accounts unlock Command Center verification,
                    dispatch, and multi-agency coordination workspaces.
                  </p>
                  <p>
                    AegisAI assists preparedness and situational awareness; during active
                    life-safety emergencies always follow official NDMA, SDMA, and district directives.
                  </p>
                </>
              )}
              {activeModal === 'help' && (
                <>
                  <p className="rounded-xl border border-[#D68B55]/40 bg-[#101B24] p-3 text-[#F3F0E8]">
                    For immediate life-threatening emergencies anywhere in India, call{' '}
                    <strong className="text-[#D68B55]">112 (ERSS)</strong>,{' '}
                    <strong className="text-[#A8C9C2]">1078 (NDMA)</strong>, or{' '}
                    <strong className="text-[#A8C9C2]">1070 / 1077</strong> (State/District EOC).
                  </p>
                  <p>
                    Authorized responders and disaster coordinators can create an operator account
                    or sign in directly through the Authority Portal using their official email and
                    agency service ID.
                  </p>
                </>
              )}
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="rounded-xl bg-[#F3F0E8] px-4 py-2 text-[12px] font-semibold text-[#17252B] hover:bg-[#D5E2DC]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
