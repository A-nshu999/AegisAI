import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, KeyRound, MailCheck, RefreshCw } from 'lucide-react';
import { AuthLayoutShell } from '@/components/auth/AuthLayoutShell';
import {
  AuthAlertBanner,
  AuthField,
  AuthSubmitButton,
  PasswordField,
} from '@/components/auth/AuthFormPrimitives';
import { useAuth } from '@/context/AuthContext';

export const ForgotPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const { requestPasswordReset } = useAuth();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await requestPasswordReset(email);
      if (!res.ok) {
        setErrorMsg(res.error || 'Could not initiate password recovery.');
        return;
      }
      navigate('/auth/verify', {
        state: {
          email: email.trim().toLowerCase(),
          purpose: 'PASSWORD_RESET',
          notice: res.message,
        },
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayoutShell backTo="/auth" backLabel="All Sign-In Options">
      <div className="mx-auto w-full max-w-md rounded-3xl border border-[#A8C9C2]/25 bg-[#F3F0E8] p-7 text-[#17252B] shadow-2xl sm:p-9">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#20343B] text-[#A8C9C2]">
          <KeyRound className="h-5 w-5" />
        </div>

        <h1 className="mt-5 font-display text-[26px] font-bold tracking-tight text-[#17252B]">
          Reset Your Password
        </h1>
        <p className="mt-1.5 text-[13px] leading-relaxed text-[#17252B]/75">
          Enter your registered email to receive verification instructions.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {errorMsg && <AuthAlertBanner kind="error" message={errorMsg} tone="light" />}

          <AuthField
            id="forgot-email"
            label="Registered Email Address"
            type="email"
            value={email}
            onChange={setEmail}
            placeholder="name@example.in"
            autoComplete="email"
            required
            tone="light"
          />

          <AuthSubmitButton
            loading={submitting}
            label="Send Verification Code"
            variant="citizen"
          />
        </form>

        <div className="mt-6 flex items-center justify-between border-t border-[#17252B]/10 pt-4 text-[12px]">
          <Link to="/auth/citizen/login" className="font-semibold text-[#20343B] hover:underline">
            Citizen Sign In
          </Link>
          <Link to="/auth/authority/login" className="font-semibold text-[#20343B] hover:underline">
            Authority Sign In
          </Link>
        </div>
      </div>
    </AuthLayoutShell>
  );
};

interface VerifyLocationState {
  email?: string;
  purpose?: 'PASSWORD_RESET' | 'EMAIL_VERIFICATION';
  notice?: string;
}

export const VerifyOtpPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const routeState = (location.state as VerifyLocationState | null) || {};
  const { verifyOtp, resendOtp, completePasswordReset } = useAuth();

  const [email, setEmail] = useState(routeState.email || '');
  const purpose = routeState.purpose || 'PASSWORD_RESET';

  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const [cooldown, setCooldown] = useState(60);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(routeState.notice || null);

  // Post-OTP step state
  const [resetToken, setResetToken] = useState<string | null>(null);
  const [verifiedEmailDone, setVerifiedEmailDone] = useState(false);
  const [passwordResetDone, setPasswordResetDone] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const handleDigitChange = (index: number, raw: string) => {
    const clean = raw.replace(/\D/g, '');
    if (!clean) {
      setDigits((prev) => {
        const next = [...prev];
        next[index] = '';
        return next;
      });
      return;
    }

    if (clean.length > 1) {
      // Support paste across remaining inputs
      const pasted = clean.slice(0, 6).split('');
      setDigits((prev) => {
        const next = [...prev];
        pasted.forEach((ch, offset) => {
          if (index + offset < 6) next[index + offset] = ch;
        });
        return next;
      });
      const nextFocus = Math.min(index + pasted.length, 5);
      inputRefs.current[nextFocus]?.focus();
      return;
    }

    setDigits((prev) => {
      const next = [...prev];
      next[index] = clean;
      return next;
    });
    if (index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const code = digits.join('');
    if (code.length !== 6) {
      setErrorMsg('Please enter the complete 6-digit verification code.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await verifyOtp({ email, code, purpose });
      if (!res.ok) {
        setErrorMsg(res.error || 'Verification failed.');
        return;
      }

      if (purpose === 'PASSWORD_RESET' && res.data?.resetToken) {
        setResetToken(res.data.resetToken);
        setStatusMsg('Code verified. Set a strong new password below.');
      } else {
        setVerifiedEmailDone(true);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0 || !email) return;
    setErrorMsg(null);
    setResending(true);
    try {
      const res = await resendOtp(email, purpose);
      if (!res.ok) {
        setErrorMsg(res.error || 'Unable to resend code right now.');
        if (res.cooldownRemainingSec) setCooldown(res.cooldownRemainingSec);
        return;
      }
      setCooldown(res.cooldownRemainingSec ?? 60);
      setStatusMsg(res.message || 'Verification code resent.');
    } finally {
      setResending(false);
    }
  };

  const handlePasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!resetToken) return;
    if (newPassword !== confirmNewPassword) {
      setErrorMsg('New passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await completePasswordReset({ email, resetToken, newPassword });
      if (!res.ok) {
        setErrorMsg(res.error || 'Password update failed.');
        return;
      }
      setPasswordResetDone(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayoutShell backTo="/auth" backLabel="Back to Sign In">
      <div className="mx-auto w-full max-w-md rounded-3xl border border-[#A8C9C2]/25 bg-[#F3F0E8] p-7 text-[#17252B] shadow-2xl sm:p-9">
        {passwordResetDone ? (
          <div className="space-y-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D5E2DC] text-[#20343B]">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h1 className="font-display text-[24px] font-bold text-[#17252B]">
              Password Updated
            </h1>
            <p className="text-[13px] leading-relaxed text-[#17252B]/75">
              Your credentials for <strong>{email}</strong> have been updated securely. Choose your
              portal below to sign in.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('/auth/citizen/login')}
                className="rounded-xl bg-[#20343B] px-4 py-2.5 text-[13px] font-semibold text-[#F3F0E8] hover:bg-[#101B24]"
              >
                Citizen Sign In
              </button>
              <button
                type="button"
                onClick={() => navigate('/auth/authority/login')}
                className="rounded-xl border border-[#20343B]/25 bg-white px-4 py-2.5 text-[13px] font-semibold text-[#20343B] hover:bg-[#D5E2DC]/50"
              >
                Authority Sign In
              </button>
            </div>
          </div>
        ) : verifiedEmailDone ? (
          <div className="space-y-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D5E2DC] text-[#20343B]">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h1 className="font-display text-[24px] font-bold text-[#17252B]">
              Email Verified
            </h1>
            <p className="text-[13px] leading-relaxed text-[#17252B]/75">
              Your address <strong>{email}</strong> is verified for AegisAI emergency notifications.
            </p>
            <button
              type="button"
              onClick={() => navigate('/citizen', { replace: true })}
              className="inline-flex items-center gap-2 rounded-xl bg-[#20343B] px-5 py-3 text-[13px] font-semibold text-[#F3F0E8] hover:bg-[#101B24]"
            >
              <span>Continue to Citizen Portal</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        ) : resetToken ? (
          <form onSubmit={handlePasswordUpdate} className="space-y-4">
            <h1 className="font-display text-[24px] font-bold text-[#17252B]">
              Set New Password
            </h1>
            {statusMsg && <AuthAlertBanner kind="success" message={statusMsg} tone="light" />}
            {errorMsg && <AuthAlertBanner kind="error" message={errorMsg} tone="light" />}

            <PasswordField
              id="reset-new-password"
              label="New Password"
              value={newPassword}
              onChange={setNewPassword}
              autoComplete="new-password"
              required
              showStrength
              tone="light"
            />
            <PasswordField
              id="reset-confirm-password"
              label="Confirm New Password"
              value={confirmNewPassword}
              onChange={setConfirmNewPassword}
              autoComplete="new-password"
              required
              tone="light"
            />
            <AuthSubmitButton loading={submitting} label="Update Password" variant="citizen" />
          </form>
        ) : (
          <form onSubmit={handleVerifySubmit} className="space-y-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#20343B] text-[#A8C9C2]">
              <MailCheck className="h-5 w-5" />
            </div>

            <div>
              <h1 className="font-display text-[25px] font-bold tracking-tight text-[#17252B]">
                Verify 6-Digit Code
              </h1>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[#17252B]/75">
                Enter the 6-digit verification code dispatched for{' '}
                {purpose === 'PASSWORD_RESET' ? 'password recovery' : 'email verification'}.
              </p>
            </div>

            {statusMsg && <AuthAlertBanner kind="success" message={statusMsg} tone="light" />}
            {errorMsg && <AuthAlertBanner kind="error" message={errorMsg} tone="light" />}

            <AuthField
              id="verify-email-field"
              label="Account Email"
              type="email"
              value={email}
              onChange={setEmail}
              placeholder="name@example.in"
              required
              tone="light"
            />

            <div className="space-y-2">
              <label className="block text-[12px] font-semibold tracking-wide text-[#17252B]">
                Verification Code
              </label>
              <div className="grid grid-cols-6 gap-2">
                {digits.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => {
                      inputRefs.current[index] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    aria-label={`Verification digit ${index + 1}`}
                    value={digit}
                    onChange={(e) => handleDigitChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    className="h-12 w-full rounded-xl border border-[#17252B]/20 bg-white text-center font-mono-tabular text-[18px] font-bold text-[#17252B] outline-none transition-colors focus:border-[#20343B] focus:ring-2 focus:ring-[#A8C9C2]/50"
                  />
                ))}
              </div>
            </div>

            <AuthSubmitButton loading={submitting} label="Verify Code" variant="citizen" />

            <div className="flex items-center justify-between border-t border-[#17252B]/10 pt-4 text-[12px]">
              <button
                type="button"
                disabled={cooldown > 0 || resending || !email}
                onClick={handleResend}
                className="inline-flex items-center gap-1.5 font-semibold text-[#20343B] disabled:text-[#17252B]/40"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${resending ? 'animate-spin' : ''}`} />
                <span>
                  {cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend verification code'}
                </span>
              </button>
              <Link
                to="/auth/forgot-password"
                className="text-[#17252B]/70 hover:text-[#17252B] hover:underline"
              >
                Change email
              </Link>
            </div>
          </form>
        )}
      </div>
    </AuthLayoutShell>
  );
};
