import React, { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, MapPin, Shield } from 'lucide-react';
import { AuthLayoutShell } from '@/components/auth/AuthLayoutShell';
import {
  AuthAlertBanner,
  AuthField,
  AuthSubmitButton,
  PasswordField,
} from '@/components/auth/AuthFormPrimitives';
import { useAuth } from '@/context/AuthContext';
import { getStates, getUnionTerritories } from '@/config/regions';

interface CitizenAuthPageProps {
  mode: 'login' | 'signup';
}

export const CitizenAuthPage: React.FC<CitizenAuthPageProps> = ({ mode }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { loginCitizen, signupCitizen, providers } = useAuth();

  const stateOptions = useMemo(
    () => [
      ...getStates().map((s) => `${s.name} (State)`),
      ...getUnionTerritories().map((u) => `${u.name} (UT)`),
    ],
    []
  );

  // Shared form state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [stateLocation, setStateLocation] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [termsAccepted, setTermsAccepted] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [signupSuccessEmail, setSignupSuccessEmail] = useState<string | null>(null);

  const redirectTo =
    (location.state as { from?: string } | null)?.from || '/citizen';

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await loginCitizen({ email, password, rememberMe });
      if (!res.ok) {
        setErrorMsg(res.error || 'Unable to sign in.');
        return;
      }
      navigate(redirectTo, { replace: true });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match. Please verify both password fields.');
      return;
    }
    if (!termsAccepted) {
      setErrorMsg('Please agree to the Privacy Policy and Terms of Service.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await signupCitizen({
        fullName,
        email,
        password,
        phone: phone.trim() || undefined,
        stateLocation: stateLocation || undefined,
        termsAccepted,
        rememberMe,
      });
      if (!res.ok) {
        setErrorMsg(res.error || 'Account creation failed.');
        return;
      }
      setSignupSuccessEmail(email.trim().toLowerCase());
    } finally {
      setSubmitting(false);
    }
  };

  const isLogin = mode === 'login';

  return (
    <AuthLayoutShell
      backTo="/auth"
      backLabel="All Roles"
      rightAction={
        <Link
          to="/auth/authority/login"
          className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-[#20343B] bg-[#101B24] px-3.5 py-2 text-[12px] font-medium text-[#AAB9B6] hover:border-[#A8C9C2]/40 hover:text-[#F3F0E8]"
        >
          <span>Authority Portal?</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      }
    >
      <div className="mx-auto grid w-full max-w-5xl grid-cols-1 overflow-hidden rounded-3xl border border-[#A8C9C2]/25 bg-[#F3F0E8] text-[#17252B] shadow-2xl lg:grid-cols-12">
        {/* LEFT COLUMN — EDITORIAL RESCUE PHOTOGRAPHY */}
        <div className="relative flex min-h-[260px] flex-col justify-between overflow-hidden bg-[#101B24] p-7 text-[#F3F0E8] lg:col-span-5 lg:min-h-[600px] lg:p-9">
          <img
            src={
              isLogin
                ? '/assets/disaster-response/ndrf-flood-bihar.jpg'
                : '/assets/disaster-response/relief-camp-medical-assistance.jpg'
            }
            alt={
              isLogin
                ? 'NDRF flood response boat assisting affected residents across inundated districts'
                : 'Medical emergency assistance and relief support camp caring for evacuated citizens'
            }
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-[#101B24]/70" />

          <div className="relative z-10 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#A8C9C2]/40 bg-[#101B24]/80 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#A8C9C2]">
              <Shield className="h-3 w-3" />
              Citizen Safety Network
            </span>
            <span className="font-mono-tabular text-[10px] uppercase tracking-wider text-[#D5E2DC]">
              India · 28 States / 8 UTs
            </span>
          </div>

          <div className="relative z-10 mt-10 space-y-4">
            <blockquote className="font-display text-[24px] font-bold leading-[1.2] tracking-tight text-[#F3F0E8] sm:text-[27px]">
              &ldquo;Preparedness saves lives. Awareness guides action.&rdquo;
            </blockquote>
            <p className="text-[13px] leading-relaxed text-[#D5E2DC]">
              Receive verified disaster advisories, identify safer evacuation corridors, and connect
              with local relief shelters across India.
            </p>
            <div className="flex items-center justify-between border-t border-[#F3F0E8]/20 pt-3 text-[11px] text-[#AAB9B6]">
              <span>
                {isLogin
                  ? 'Documentary relief visual · NDRF Bihar'
                  : 'Medical relief support · Uttarakhand'}
              </span>
              <span className="text-[#D68B55]">ERSS 112 · NDMA 1078</span>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN — FORM PANEL (WARM IVORY) */}
        <div className="flex flex-col justify-center bg-[#F3F0E8] p-6 sm:p-10 lg:col-span-7">
          {/* Role Mode Switcher */}
          <div className="mb-6 flex items-center justify-between border-b border-[#17252B]/10 pb-4">
            <div className="inline-flex rounded-xl border border-[#17252B]/15 bg-[#D5E2DC]/45 p-1 text-[12px] font-semibold">
              <Link
                to="/auth/citizen/login"
                className={`rounded-lg px-3.5 py-1.5 transition-colors ${
                  isLogin ? 'bg-[#20343B] text-[#F3F0E8]' : 'text-[#17252B]/70 hover:text-[#17252B]'
                }`}
              >
                Sign In
              </Link>
              <Link
                to="/auth/citizen/signup"
                className={`rounded-lg px-3.5 py-1.5 transition-colors ${
                  !isLogin ? 'bg-[#20343B] text-[#F3F0E8]' : 'text-[#17252B]/70 hover:text-[#17252B]'
                }`}
              >
                Create Account
              </Link>
            </div>
            <Link
              to="/explore"
              className="inline-flex items-center gap-1 text-[12px] font-medium text-[#20343B] hover:underline"
            >
              <MapPin className="h-3.5 w-3.5" />
              <span>Public Map</span>
            </Link>
          </div>

          {signupSuccessEmail ? (
            <div className="space-y-5 py-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D5E2DC] text-[#20343B]">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div>
                <h1 className="font-display text-[24px] font-bold text-[#17252B]">
                  Citizen Account Active
                </h1>
                <p className="mt-2 text-[14px] leading-relaxed text-[#17252B]/75">
                  Your account for <strong>{signupSuccessEmail}</strong> is active and signed in. A
                  6-digit email verification code has been dispatched so you can verify your
                  address anytime.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => navigate('/citizen', { replace: true })}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#20343B] px-5 py-3 text-[13px] font-semibold text-[#F3F0E8] hover:bg-[#101B24]"
                >
                  <span>Enter Citizen Portal</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    navigate('/auth/verify', {
                      state: { email: signupSuccessEmail, purpose: 'EMAIL_VERIFICATION' },
                    })
                  }
                  className="rounded-xl border border-[#20343B]/25 bg-white px-4 py-3 text-[13px] font-semibold text-[#20343B] hover:bg-[#D5E2DC]/40"
                >
                  Verify 6-Digit Email Code
                </button>
              </div>
            </div>
          ) : isLogin ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div className="mb-2">
                <h1 className="font-display text-[26px] font-bold tracking-tight text-[#17252B]">
                  Welcome Back
                </h1>
                <p className="mt-1 text-[13px] text-[#17252B]/70">
                  Access alerts, safety guidance and emergency support.
                </p>
              </div>

              {errorMsg && <AuthAlertBanner kind="error" message={errorMsg} tone="light" />}

              <AuthField
                id="citizen-login-email"
                label="Email Address"
                type="email"
                value={email}
                onChange={setEmail}
                placeholder="citizen@example.in"
                autoComplete="email"
                required
                tone="light"
              />

              <PasswordField
                id="citizen-login-password"
                label="Password"
                value={password}
                onChange={setPassword}
                autoComplete="current-password"
                required
                tone="light"
                rightElement={
                  <Link
                    to="/auth/forgot-password"
                    className="text-[12px] font-semibold text-[#20343B] hover:text-[#D68B55]"
                  >
                    Forgot password?
                  </Link>
                }
              />

              <label className="flex items-center gap-2.5 pt-1 text-[12px] text-[#17252B]/80">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-[#17252B]/30 accent-[#20343B]"
                />
                <span>Keep me signed in on this device (14 days)</span>
              </label>

              <div className="pt-2">
                <AuthSubmitButton loading={submitting} label="Sign In" variant="citizen" />
              </div>

              {providers.googleOAuthEnabled && (
                <div className="pt-1">
                  <div className="relative my-3 flex items-center justify-center">
                    <div className="h-px w-full bg-[#17252B]/10" />
                    <span className="bg-[#F3F0E8] px-3 text-[11px] uppercase tracking-wider text-[#17252B]/50">
                      Or
                    </span>
                    <div className="h-px w-full bg-[#17252B]/10" />
                  </div>
                  <a
                    href="/api/auth/google"
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#17252B]/20 bg-white px-4 py-2.5 text-[13px] font-semibold text-[#17252B] hover:bg-[#D5E2DC]/40"
                  >
                    <span>Continue with Google</span>
                  </a>
                </div>
              )}

              <p className="pt-2 text-center text-[13px] text-[#17252B]/75">
                Don&apos;t have an account?{' '}
                <Link
                  to="/auth/citizen/signup"
                  className="font-semibold text-[#20343B] underline-offset-4 hover:underline"
                >
                  Create Account
                </Link>
              </p>
            </form>
          ) : (
            <form onSubmit={handleSignupSubmit} className="space-y-3.5">
              <div className="mb-1">
                <h1 className="font-display text-[25px] font-bold tracking-tight text-[#17252B]">
                  Create Your Citizen Account
                </h1>
                <p className="mt-1 text-[13px] text-[#17252B]/70">
                  Register for personalised regional alerts, incident reporting, and safe shelter
                  routing.
                </p>
              </div>

              {errorMsg && <AuthAlertBanner kind="error" message={errorMsg} tone="light" />}

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <AuthField
                  id="citizen-signup-name"
                  label="Full Name"
                  value={fullName}
                  onChange={setFullName}
                  placeholder="Aarav Sharma"
                  autoComplete="name"
                  required
                  tone="light"
                />
                <AuthField
                  id="citizen-signup-phone"
                  label="Mobile Number"
                  type="tel"
                  value={phone}
                  onChange={setPhone}
                  placeholder="+91 98XXXXXXXX"
                  optionalTag="Optional"
                  autoComplete="tel"
                  tone="light"
                />
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <AuthField
                  id="citizen-signup-email"
                  label="Email Address"
                  type="email"
                  value={email}
                  onChange={setEmail}
                  placeholder="citizen@example.in"
                  autoComplete="email"
                  required
                  tone="light"
                />
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="citizen-signup-state"
                      className="block text-[12px] font-semibold tracking-wide text-[#17252B]"
                    >
                      State / UT Location
                    </label>
                    <span className="text-[11px] text-[#17252B]/60">Optional</span>
                  </div>
                  <select
                    id="citizen-signup-state"
                    value={stateLocation}
                    onChange={(e) => setStateLocation(e.target.value)}
                    className="w-full rounded-xl border border-[#17252B]/15 bg-white px-3 py-2.5 text-[13px] text-[#17252B] outline-none focus:border-[#20343B]"
                  >
                    <option value="">All India / Detect Later</option>
                    {stateOptions.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <PasswordField
                id="citizen-signup-password"
                label="Password"
                value={password}
                onChange={setPassword}
                autoComplete="new-password"
                required
                showStrength
                tone="light"
              />

              <PasswordField
                id="citizen-signup-confirm"
                label="Confirm Password"
                value={confirmPassword}
                onChange={setConfirmPassword}
                autoComplete="new-password"
                required
                tone="light"
              />

              <label className="flex items-start gap-2.5 pt-1 text-[12px] text-[#17252B]/80">
                <input
                  type="checkbox"
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-[#17252B]/30 accent-[#20343B]"
                />
                <span>
                  I agree to the AegisAI Privacy Policy &amp; Terms of Service for emergency
                  communication and location safety guidance.
                </span>
              </label>

              <div className="pt-1">
                <AuthSubmitButton loading={submitting} label="Create Account" variant="citizen" />
              </div>

              <p className="text-center text-[13px] text-[#17252B]/75">
                Already registered?{' '}
                <Link
                  to="/auth/citizen/login"
                  className="font-semibold text-[#20343B] underline-offset-4 hover:underline"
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
