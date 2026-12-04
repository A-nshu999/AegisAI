export type ServerUserRole = 'CITIZEN' | 'AUTHORITY' | 'ADMIN';
export type AccountStatus = 'ACTIVE' | 'PENDING_APPROVAL' | 'SUSPENDED';

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  role: ServerUserRole;
  status: AccountStatus;
  phone?: string;
  stateLocation?: string;
  department?: string;
  employeeId?: string;
  emailVerified: boolean;
  createdAt: string;
}

export interface AuthProvidersInfo {
  googleOAuthEnabled: boolean;
  authoritySsoLabel: string;
  authoritySsoEnabled: boolean;
}

export interface AuthActionResult<T = AuthUser> {
  ok: boolean;
  error?: string;
  code?: string;
  status?: string;
  cooldownRemainingSec?: number;
  message?: string;
  data?: T;
}

async function postAuthJson<T>(url: string, body?: Record<string, unknown>): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({ ok: false, error: `HTTP ${res.status}` }));
  if (!res.ok && !json.error) {
    json.error = `Request failed (${res.status})`;
  }
  return json as T;
}

export async function fetchAuthProviders(): Promise<AuthProvidersInfo> {
  try {
    const res = await fetch('/api/auth/providers', { credentials: 'include' });
    if (!res.ok) throw new Error('Failed to load providers');
    const json = await res.json();
    return {
      googleOAuthEnabled: Boolean(json.googleOAuthEnabled),
      authoritySsoLabel: json.authoritySsoLabel || 'Agency SSO Gateway',
      authoritySsoEnabled: Boolean(json.authoritySsoEnabled),
    };
  } catch {
    return {
      googleOAuthEnabled: false,
      authoritySsoLabel: 'Agency SSO Gateway',
      authoritySsoEnabled: false,
    };
  }
}

export async function fetchCurrentSession(): Promise<{
  authenticated: boolean;
  user: AuthUser | null;
}> {
  const res = await fetch('/api/auth/me', { credentials: 'include' });
  if (!res.ok) {
    return { authenticated: false, user: null };
  }
  const json = await res.json();
  return {
    authenticated: Boolean(json?.authenticated && json?.user),
    user: json?.user ?? null,
  };
}

export async function apiCitizenSignup(payload: {
  fullName: string;
  email: string;
  password: string;
  phone?: string;
  stateLocation?: string;
  termsAccepted: boolean;
  rememberMe?: boolean;
}): Promise<AuthActionResult<AuthUser>> {
  const json = await postAuthJson<{ ok: boolean; error?: string; user?: AuthUser }>(
    '/api/auth/citizen/signup',
    payload
  );
  return { ok: Boolean(json.ok), error: json.error, data: json.user };
}

export async function apiCitizenLogin(payload: {
  email: string;
  password: string;
  rememberMe?: boolean;
}): Promise<AuthActionResult<AuthUser>> {
  const json = await postAuthJson<{ ok: boolean; error?: string; user?: AuthUser }>(
    '/api/auth/citizen/login',
    payload
  );
  return { ok: Boolean(json.ok), error: json.error, data: json.user };
}

export async function apiAuthorityLogin(payload: {
  email: string;
  password: string;
  department?: string;
  rememberDevice?: boolean;
}): Promise<AuthActionResult<AuthUser>> {
  const json = await postAuthJson<{
    ok: boolean;
    code?: string;
    error?: string;
    user?: AuthUser;
  }>('/api/auth/authority/login', payload);
  return { ok: Boolean(json.ok), code: json.code, error: json.error, data: json.user };
}

export async function apiAuthoritySignup(payload: {
  fullName: string;
  email: string;
  password: string;
  department: string;
  employeeId: string;
  stateJurisdiction: string;
  termsAccepted: boolean;
  rememberDevice?: boolean;
}): Promise<AuthActionResult<AuthUser>> {
  const json = await postAuthJson<{
    ok: boolean;
    error?: string;
    user?: AuthUser;
  }>('/api/auth/authority/signup', payload);
  return {
    ok: Boolean(json.ok),
    error: json.error,
    data: json.user,
  };
}

export async function apiForgotPassword(email: string): Promise<AuthActionResult<null>> {
  const json = await postAuthJson<{
    ok: boolean;
    message?: string;
    error?: string;
    cooldownRemainingSec?: number;
  }>('/api/auth/forgot-password', { email });
  return {
    ok: Boolean(json.ok),
    message: json.message,
    error: json.error,
    cooldownRemainingSec: json.cooldownRemainingSec,
  };
}

export async function apiResendOtp(
  email: string,
  purpose: 'PASSWORD_RESET' | 'EMAIL_VERIFICATION'
): Promise<AuthActionResult<null>> {
  const json = await postAuthJson<{
    ok: boolean;
    message?: string;
    error?: string;
    cooldownRemainingSec?: number;
  }>('/api/auth/otp/resend', { email, purpose });
  return {
    ok: Boolean(json.ok),
    message: json.message,
    error: json.error,
    cooldownRemainingSec: json.cooldownRemainingSec,
  };
}

export async function apiVerifyOtp(payload: {
  email: string;
  code: string;
  purpose: 'PASSWORD_RESET' | 'EMAIL_VERIFICATION';
}): Promise<AuthActionResult<{ resetToken?: string; user?: AuthUser }>> {
  const json = await postAuthJson<{
    ok: boolean;
    verified?: boolean;
    resetToken?: string;
    user?: AuthUser;
    error?: string;
  }>('/api/auth/verify-otp', payload);
  return {
    ok: Boolean(json.ok && json.verified),
    error: json.error,
    data: { resetToken: json.resetToken, user: json.user },
  };
}

export async function apiResetPassword(payload: {
  email: string;
  resetToken: string;
  newPassword: string;
}): Promise<AuthActionResult<null>> {
  const json = await postAuthJson<{ ok: boolean; message?: string; error?: string }>(
    '/api/auth/reset-password',
    payload
  );
  return { ok: Boolean(json.ok), message: json.message, error: json.error };
}

export async function apiLogout(): Promise<void> {
  await postAuthJson('/api/auth/logout');
}

export interface PasswordStrengthInfo {
  score: 0 | 1 | 2 | 3 | 4;
  label: 'Enter password' | 'Weak' | 'Fair' | 'Strong' | 'Verified Strong';
  checks: {
    minLength: boolean;
    hasUpper: boolean;
    hasLower: boolean;
    hasDigitOrSymbol: boolean;
  };
}

export function evaluatePasswordStrength(password: string): PasswordStrengthInfo {
  const checks = {
    minLength: password.length >= 8,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasDigitOrSymbol: /[0-9!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password),
  };

  if (!password) {
    return { score: 0, label: 'Enter password', checks };
  }

  const passedCount = Object.values(checks).filter(Boolean).length;
  if (passedCount <= 1) return { score: 1, label: 'Weak', checks };
  if (passedCount === 2 || passedCount === 3) return { score: 2, label: 'Fair', checks };
  if (password.length >= 11) return { score: 4, label: 'Verified Strong', checks };
  return { score: 3, label: 'Strong', checks };
}
