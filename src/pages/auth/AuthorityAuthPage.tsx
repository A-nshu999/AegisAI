import React, { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Lock, ShieldCheck } from 'lucide-react';
import { AuthLayoutShell } from '@/components/auth/AuthLayoutShell';
import {
  AuthAlertBanner,
  AuthField,
  AuthSubmitButton,
  PasswordField,
} from '@/components/auth/AuthFormPrimitives';
import { useAuth } from '@/context/AuthContext';
import { getStates, getUnionTerritories } from '@/config/regions';

interface AuthorityAuthPageProps {
  mode: 'login' | 'signup';
}

const DEPARTMENTS = [
  'NDMA — National Disaster Management Authority',
  'SDMA — State Disaster Management Authority',
  'NDRF / SDRF Field Response Force',
  'District Emergency Operations Centre (DEOC)',
  'Fire & Emergency Response Services',
  'State Police / Traffic & Evacuation Control',
  'Public Health & Emergency Medical Command',
];

export const AuthorityAuthPage: React.FC<AuthorityAuthPageProps> = ({ mode }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { loginAuthority, signupAuthority, providers } = useAuth();

  const stateOptions = useMemo(
    () => [
      'National / Multi-State Operations',
      ...getStates().map((s) => s.name),
      ...getUnionTerritories().map((u) => `${u.name} (UT)`),
    ],
    []
  );

  // Form states
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [stateJurisdiction, setStateJurisdiction] = useState('National / Multi-State Operations');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [rememberDevice, setRememberDevice] = useState(true);
  const [termsAccepted, setTermsAccepted] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const redirectTo =
    (location.state as { from?: string } | null)?.from || '/command';
  const isLogin = mode === 'login';

  const handleAuthorityLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await loginAuthority({
        email,
        password,
        department: department || undefined,
        rememberDevice,
      });
      if (!res.ok) {
        setErrorMsg(res.error || 'Authentication failed.');
        return;
      }
      navigate(redirectTo, { replace: true });
    } finally {
      setSubmitting(false);
    }
  };

  const handleAuthoritySignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!department) {
      setErrorMsg('Please select your agency or emergency department.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }
    if (!termsAccepted) {
      setErrorMsg('Please agree to the AegisAI Privacy Policy & Governance Terms.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await signupAuthority({
        fullName,
        email,
        password,
        department,
        employeeId,
        stateJurisdiction,
        termsAccepted,
        rememberDevice,
      });
      if (!res.ok) {
        setErrorMsg(res.error || 'Could not create authority account.');
        return;
      }
      navigate(redirectTo, { replace: true });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayoutShell
      backTo="/auth"
      backLabel="All Roles"
      rightAction={
        <Link
          to="/auth/citizen/login"
          className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-[#A8C9C2]/25 bg-[#20343B]/60 px-3.5 py-2 text-[12px] font-medium text-[#D5E2DC] hover:text-[#F3F0E8]"
        >
          <span>Citizen Portal?</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      }
    >
      <div className="mx-auto grid w-full max-w-5xl grid-cols-1 overflow-hidden rounded-3xl border border-[#A8C9C2]/25 bg-[#20343B] text-[#F3F0E8] shadow-2xl lg:grid-cols-12">
        {/* LEFT COLUMN — COMMAND ROOM & RADAR VISUAL */}
        <div className="relative flex min-h-[260px] flex-col justify-between overflow-hidden bg-[#101B24] p-7 lg:col-span-5 lg:min-h-[620px] lg:p-9">
          <img
            src={
              isLogin
                ? '/assets/disaster-response/command-mission-control.jpg'
                : '/assets/disaster-response/imd-doppler-weather-radar.jpg'
            }
            alt={
              isLogin
                ? 'Multi-console emergency operations and telemetry monitoring room'
                : 'IMD Doppler radar telemetry dome supporting national hazard monitoring'
            }
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-[#101B24]/78" />

          {/* Corner Grid Accents */}
          <div className="relative z-10 flex items-center justify-between gap-2 border-b border-[#A8C9C2]/20 pb-3">
            <span className="inline-flex items-center gap-1.5 rounded-md border border-[#D68B55]/50 bg-[#101B24]/90 px-2.5 py-1 font-mono-tabular text-[10px] font-semibold uppercase tracking-[0.12em] text-[#D68B55]">
              <Lock className="h-3 w-3" />
              EOC Command Gate
            </span>
            <span className="font-mono-tabular text-[10px] text-[#A8C9C2]">RBAC // VERIFIED</span>
          </div>

          <div className="relative z-10 mt-10 space-y-4">
            <h2 className="font-display text-[25px] font-bold leading-[1.18] tracking-tight text-[#F3F0E8] sm:text-[28px]">
              Intelligence Behind Every Response.
            </h2>
            <p className="text-[13px] leading-relaxed text-[#D5E2DC]">
              Coordinated incident triage, AI satellite damage mapping, multi-agency team
              dispatch, and safe evacuation route command across 28 States and 8 Union Territories.
            </p>

            <div className="grid grid-cols-2 gap-2.5 border-t border-[#A8C9C2]/20 pt-4 font-mono-tabular text-[11px]">
              <div className="rounded-xl border border-[#A8C9C2]/20 bg-[#101B24]/80 p-3">
                <div className="text-[10px] uppercase tracking-wider text-[#AAB9B6]">Coverage</div>
                <div className="mt-1 font-semibold text-[#A8C9C2]">28 States · 8 UTs</div>
              </div>
              <div className="rounded-xl border border-[#A8C9C2]/20 bg-[#101B24]/80 p-3">
                <div className="text-[10px] uppercase tracking-wider text-[#AAB9B6]">Access Mode</div>
                <div className="mt-1 font-semibold text-[#D68B55]">Authority Portal</div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN — DARK STORM TEAL COMMAND ACCESS FORM */}
        <div className="flex flex-col justify-center bg-[#20343B] p-6 sm:p-10 lg:col-span-7">
          {/* Sub-navigation */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#A8C9C2]/15 pb-4">
            <div className="inline-flex rounded-xl border border-[#A8C9C2]/20 bg-[#101B24] p-1 text-[12px] font-semibold">
              <Link
                to="/auth/authority/login"
                className={`rounded-lg px-3.5 py-1.5 transition-colors ${
                  isLogin ? 'bg-[#A8C9C2] text-[#101B24]' : 'text-[#AAB9B6] hover:text-[#F3F0E8]'
                }`}
              >
                Sign In
              </Link>
              <Link
                to="/auth/authority/signup"
                className={`rounded-lg px-3.5 py-1.5 transition-colors ${
                  !isLogin ? 'bg-[#A8C9C2] text-[#101B24]' : 'text-[#AAB9B6] hover:text-[#F3F0E8]'
                }`}
              >
                Create Account
              </Link>
            </div>
            <span className="inline-flex items-center gap-1.5 font-mono-tabular text-[11px] text-[#D68B55]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Restricted Operational Zone
            </span>
          </div>

          {isLogin ? (
            <form onSubmit={handleAuthorityLogin} className="space-y-4">
              <div>
                <h1 className="font-display text-[26px] font-bold tracking-tight text-[#F3F0E8]">
                  Command Center Access
                </h1>
                <p className="mt-1 text-[13px] font-medium text-[#D68B55]">
                  Restricted access. Authorized personnel only.
                </p>
              </div>

              {errorMsg && <AuthAlertBanner kind="error" message={errorMsg} tone="dark" />}

              <AuthField
                id="authority-login-email"
                label="Official Email"
                type="email"
                value={email}
                onChange={setEmail}
                placeholder="coordinator@ndma.gov.in"
                autoComplete="email"
                required
                tone="dark"
              />

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="authority-login-department"
                    className="block text-[12px] font-semibold tracking-wide text-[#D5E2DC]"
                  >
                    Department / Agency
                  </label>
                  <span className="text-[11px] text-[#AAB9B6]">Optional verification</span>
                </div>
                <select
                  id="authority-login-department"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full rounded-xl border border-[#A8C9C2]/20 bg-[#101B24] px-3.5 py-2.5 text-[13px] text-[#F3F0E8] outline-none focus:border-[#A8C9C2]"
                >
                  <option value="">Verify against registered agency</option>
                  {DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <PasswordField
                id="authority-login-password"
                label="Operator Password"
                value={password}
                onChange={setPassword}
                autoComplete="current-password"
                required
                tone="dark"
                rightElement={
                  <Link
                    to="/auth/forgot-password"
                    className="text-[12px] font-semibold text-[#A8C9C2] hover:text-[#F3F0E8]"
                  >
                    Forgot password?
                  </Link>
                }
              />

              <label className="flex items-center gap-2.5 pt-1 text-[12px] text-[#D5E2DC]">
                <input
                  type="checkbox"
                  checked={rememberDevice}
                  onChange={(e) => setRememberDevice(e.target.checked)}
                  className="h-4 w-4 rounded border-[#A8C9C2]/30 accent-[#A8C9C2]"
                />
                <span>Remember verified terminal (7 days)</span>
              </label>

              <div className="pt-2">
                <AuthSubmitButton
                  loading={submitting}
                  label="Sign In to Command Center"
                  variant="authority"
                />
              </div>

              {providers.authoritySsoEnabled && (
                <div className="rounded-xl border border-[#A8C9C2]/20 bg-[#101B24] p-3 text-center text-[12px] text-[#A8C9C2]">
                  {providers.authoritySsoLabel} enabled
                </div>
              )}

              <p className="pt-2 text-center text-[13px] text-[#AAB9B6]">
                Don&apos;t have an operator account?{' '}
                <Link
                  to="/auth/authority/signup"
                  className="font-semibold text-[#D68B55] underline-offset-4 hover:underline"
                >
                  Create Authority Account
                </Link>
              </p>
            </form>
          ) : (
            <form onSubmit={handleAuthoritySignup} className="space-y-3.5">
              <div>
                <h1 className="font-display text-[24px] font-bold tracking-tight text-[#F3F0E8]">
                  Create Authority Account
                </h1>
                <p className="mt-1 text-[12px] text-[#D5E2DC]">
                  Register your emergency coordinator credentials for instant Command Center access.
                </p>
              </div>

              {errorMsg && <AuthAlertBanner kind="error" message={errorMsg} tone="dark" />}

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <AuthField
                  id="auth-signup-name"
                  label="Officer Full Name"
                  value={fullName}
                  onChange={setFullName}
                  placeholder="Inspector Rajesh Verma"
                  required
                  tone="dark"
                />
                <AuthField
                  id="auth-signup-email"
                  label="Official Email"
                  type="email"
                  value={email}
                  onChange={setEmail}
                  placeholder="officer@sdma.gov.in"
                  required
                  tone="dark"
                />
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="auth-signup-dept"
                    className="block text-[12px] font-semibold tracking-wide text-[#D5E2DC]"
                  >
                    Department / Agency <span className="text-[#D68B55]">*</span>
                  </label>
                  <select
                    id="auth-signup-dept"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    required
                    className="w-full rounded-xl border border-[#A8C9C2]/20 bg-[#101B24] px-3 py-2.5 text-[13px] text-[#F3F0E8] outline-none focus:border-[#A8C9C2]"
                  >
                    <option value="">Select agency...</option>
                    {DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <AuthField
                  id="auth-signup-empid"
                  label="Official Employee / Service ID"
                  value={employeeId}
                  onChange={setEmployeeId}
                  placeholder="NDRF-04-8821"
                  required
                  tone="dark"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="auth-signup-jurisdiction"
                  className="block text-[12px] font-semibold tracking-wide text-[#D5E2DC]"
                >
                  Jurisdiction / State or UT <span className="text-[#D68B55]">*</span>
                </label>
                <select
                  id="auth-signup-jurisdiction"
                  value={stateJurisdiction}
                  onChange={(e) => setStateJurisdiction(e.target.value)}
                  className="w-full rounded-xl border border-[#A8C9C2]/20 bg-[#101B24] px-3.5 py-2.5 text-[13px] text-[#F3F0E8] outline-none focus:border-[#A8C9C2]"
                >
                  {stateOptions.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <PasswordField
                  id="auth-signup-password"
                  label="Credentials Password"
                  value={password}
                  onChange={setPassword}
                  autoComplete="new-password"
                  required
                  showStrength
                  tone="dark"
                />
                <PasswordField
                  id="auth-signup-confirm"
                  label="Confirm Password"
                  value={confirmPassword}
                  onChange={setConfirmPassword}
                  autoComplete="new-password"
                  required
                  tone="dark"
                />
              </div>

              <label className="flex items-start gap-2.5 pt-1 text-[12px] text-[#D5E2DC]">
                <input
                  type="checkbox"
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-[#A8C9C2]/30 accent-[#A8C9C2]"
                />
                <span>
                  I agree to the AegisAI Privacy Policy, Operational Governance Terms, and activity
                  audit logging.
                </span>
              </label>

              <div className="pt-1">
                <AuthSubmitButton
                  loading={submitting}
                  label="Create Authority Account"
                  variant="authority"
                />
              </div>

              <p className="pt-1 text-center text-[13px] text-[#AAB9B6]">
                Already registered?{' '}
                <Link
                  to="/auth/authority/login"
                  className="font-semibold text-[#A8C9C2] underline-offset-4 hover:underline"
                >
                  Sign In
                </Link>
              </p>
            </form>
          )}
        </div>
      </div>
    </AuthLayoutShell>
  );
};
