import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response, type Router } from 'express';

export type ServerUserRole = 'CITIZEN' | 'AUTHORITY' | 'ADMIN';
export type AccountStatus = 'ACTIVE' | 'PENDING_APPROVAL' | 'SUSPENDED';

export interface StoredUser {
  id: string;
  fullName: string;
  email: string;
  passwordHash: string;
  role: ServerUserRole;
  status: AccountStatus;
  phone?: string;
  stateLocation?: string;
  department?: string;
  employeeId?: string;
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthorityAccessRequest {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  department: string;
  employeeId: string;
  stateJurisdiction: string;
  status: 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED';
  submittedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
}

export interface OtpChallengeRecord {
  email: string;
  purpose: 'PASSWORD_RESET' | 'EMAIL_VERIFICATION';
  codeHash: string;
  expiresAtMs: number;
  lastSentAtMs: number;
  attempts: number;
  resetTokenHash?: string;
  resetExpiresAtMs?: number;
}

export interface PublicUser {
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

export interface SessionPayload {
  sub: string;
  email: string;
  role: ServerUserRole;
  status: AccountStatus;
  iat: number;
  exp: number;
}

export interface AuthRequest extends Request {
  authUser?: PublicUser;
}

const SESSION_COOKIE_NAME = 'aegis_session';
const DEFAULT_CITIZEN_TTL_SEC = 12 * 60 * 60;
const REMEMBER_ME_TTL_SEC = 14 * 24 * 60 * 60;
const AUTHORITY_TTL_SEC = 8 * 60 * 60;
const AUTHORITY_REMEMBER_TTL_SEC = 7 * 24 * 60 * 60;
const OTP_TTL_MS = 10 * 60 * 1000;
const OTP_RESEND_COOLDOWN_MS = 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function validatePasswordStrength(password: string): { valid: boolean; reason?: string } {
  if (typeof password !== 'string' || password.length < 8) {
    return { valid: false, reason: 'Password must be at least 8 characters long.' };
  }
  if (!/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/[0-9!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password)) {
    return {
      valid: false,
      reason: 'Include uppercase, lowercase, and at least one number or special character.',
    };
  }
  return { valid: true };
}

function hashSha256(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function toBase64Url(input: Buffer | string): string {
  return Buffer.from(input).toString('base64url');
}

function fromBase64Url(input: string): string {
  return Buffer.from(input, 'base64url').toString('utf8');
}

export function signSessionToken(payload: SessionPayload, secret: string): string {
  const headerB64 = toBase64Url(JSON.stringify({ alg: 'HS256', typ: 'AEGIS_SESS' }));
  const payloadB64 = toBase64Url(JSON.stringify(payload));
  const data = `${headerB64}.${payloadB64}`;
  const sig = crypto.createHmac('sha256', secret).update(data).digest('base64url');
  return `${data}.${sig}`;
}

export function verifySessionToken(token: string, secret: string): SessionPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [headerB64, payloadB64, sigB64] = parts;
    const data = `${headerB64}.${payloadB64}`;
    const expectedSig = crypto.createHmac('sha256', secret).update(data).digest();
    const providedSig = Buffer.from(sigB64, 'base64url');
    if (expectedSig.length !== providedSig.length) return null;
    if (!crypto.timingSafeEqual(expectedSig, providedSig)) return null;

    const payload = JSON.parse(fromBase64Url(payloadB64)) as SessionPayload;
    if (!payload.sub || !payload.role || !payload.exp) return null;
    const nowSec = Math.floor(Date.now() / 1000);
    if (payload.exp <= nowSec) return null;
    return payload;
  } catch {
    return null;
  }
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!cookieHeader) return cookies;
  for (const part of cookieHeader.split(';')) {
    const eqIndex = part.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = part.slice(0, eqIndex).trim();
    const val = decodeURIComponent(part.slice(eqIndex + 1).trim());
    cookies[key] = val;
  }
  return cookies;
}

export function toPublicUser(user: StoredUser): PublicUser {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    status: user.status,
    phone: user.phone,
    stateLocation: user.stateLocation,
    department: user.department,
    employeeId: user.employeeId,
    emailVerified: user.emailVerified,
    createdAt: user.createdAt,
  };
}

interface PersistedAuthState {
  users: StoredUser[];
  authorityRequests: AuthorityAccessRequest[];
}

export interface AuthServiceOptions {
  storeFilePath?: string | null;
  sessionSecret?: string;
  bootstrapAuthorityEmail?: string;
  bootstrapAuthorityPassword?: string;
  bootstrapAuthorityName?: string;
  isProduction?: boolean;
  onOtpDispatch?: (info: { email: string; code: string; purpose: 'PASSWORD_RESET' | 'EMAIL_VERIFICATION' }) => void;
}

export class AuthService {
  private users: StoredUser[] = [];
  private authorityRequests: AuthorityAccessRequest[] = [];
  private otpChallenges = new Map<string, OtpChallengeRecord>();
  private readonly storeFilePath: string | null;
  public readonly sessionSecret: string;
  public readonly isProduction: boolean;
  private readonly onOtpDispatch?: AuthServiceOptions['onOtpDispatch'];

  constructor(options: AuthServiceOptions = {}) {
    this.storeFilePath = options.storeFilePath === undefined ? null : options.storeFilePath;
    this.isProduction = options.isProduction ?? process.env.NODE_ENV === 'production';
    this.onOtpDispatch = options.onOtpDispatch;

    const envSecret = options.sessionSecret || process.env.AUTH_SECRET;
    this.sessionSecret = envSecret && envSecret.length >= 16 ? envSecret : crypto.randomBytes(32).toString('hex');

    if (this.storeFilePath && fs.existsSync(this.storeFilePath)) {
      try {
        const raw = fs.readFileSync(this.storeFilePath, 'utf8');
        const parsed = JSON.parse(raw) as PersistedAuthState;
        if (Array.isArray(parsed.users)) this.users = parsed.users;
        if (Array.isArray(parsed.authorityRequests)) this.authorityRequests = parsed.authorityRequests;
      } catch {
        this.users = [];
        this.authorityRequests = [];
      }
    }

    const seedEmail = options.bootstrapAuthorityEmail ?? process.env.AEGIS_BOOTSTRAP_AUTHORITY_EMAIL;
    const seedPassword = options.bootstrapAuthorityPassword ?? process.env.AEGIS_BOOTSTRAP_AUTHORITY_PASSWORD;
    const seedName = options.bootstrapAuthorityName ?? process.env.AEGIS_BOOTSTRAP_AUTHORITY_NAME ?? 'NDMA Duty Coordinator';

    if (seedEmail && seedPassword) {
      this.ensureBootstrapAuthority(seedEmail, seedPassword, seedName);
    }
  }

  private persist(): void {
    if (!this.storeFilePath) return;
    const dir = path.dirname(this.storeFilePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const payload: PersistedAuthState = {
      users: this.users,
      authorityRequests: this.authorityRequests,
    };
    fs.writeFileSync(this.storeFilePath, JSON.stringify(payload, null, 2), 'utf8');
  }

  public ensureBootstrapAuthority(email: string, password: string, fullName: string): PublicUser {
    const normalizedEmail = email.trim().toLowerCase();
    const existing = this.users.find((u) => u.email === normalizedEmail);
    if (existing) {
      return toPublicUser(existing);
    }
    const now = new Date().toISOString();
    const adminUser: StoredUser = {
      id: `auth-admin-${crypto.randomBytes(4).toString('hex')}`,
      fullName: fullName.trim(),
      email: normalizedEmail,
      passwordHash: hashPassword(password),
      role: 'ADMIN',
      status: 'ACTIVE',
      department: 'NDMA National Emergency Operations Centre',
      employeeId: 'EOC-ADMIN-01',
      stateLocation: 'New Delhi',
      emailVerified: true,
      createdAt: now,
      updatedAt: now,
    };
    this.users.push(adminUser);
    this.persist();
    return toPublicUser(adminUser);
  }

  public findUserById(id: string): StoredUser | undefined {
    return this.users.find((u) => u.id === id);
  }

  public findUserByEmail(email: string): StoredUser | undefined {
    const norm = email.trim().toLowerCase();
    return this.users.find((u) => u.email === norm);
  }

  public signupCitizen(input: {
    fullName: string;
    email: string;
    password: string;
    phone?: string;
    stateLocation?: string;
    termsAccepted: boolean;
  }): { ok: true; user: PublicUser; otpDispatched: boolean } | { ok: false; status: number; error: string } {
    const fullName = (input.fullName || '').trim();
    const email = (input.email || '').trim().toLowerCase();
    const password = input.password || '';

    if (fullName.length < 2) {
      return { ok: false, status: 400, error: 'Please enter your full name (at least 2 characters).' };
    }
    if (!EMAIL_REGEX.test(email)) {
      return { ok: false, status: 400, error: 'Please provide a valid email address.' };
    }
    const strength = validatePasswordStrength(password);
    if (!strength.valid) {
      return { ok: false, status: 400, error: strength.reason || 'Weak password.' };
    }
    if (!input.termsAccepted) {
      return { ok: false, status: 400, error: 'You must agree to the Privacy Policy and Terms of Service.' };
    }

    const phoneClean = input.phone ? input.phone.replace(/[\s-]/g, '').trim() : '';
    if (phoneClean && !/^(\+91)?[6-9]\d{9}$/.test(phoneClean)) {
      return { ok: false, status: 400, error: 'Enter a valid 10-digit Indian mobile number (with or without +91).' };
    }

    if (this.findUserByEmail(email)) {
      return { ok: false, status: 409, error: 'An account with this email already exists. Please sign in instead.' };
    }

    const now = new Date().toISOString();
    const user: StoredUser = {
      id: `cit-${crypto.randomBytes(6).toString('hex')}`,
      fullName,
      email,
      passwordHash: hashPassword(password),
      role: 'CITIZEN',
      status: 'ACTIVE',
      phone: phoneClean || undefined,
      stateLocation: input.stateLocation?.trim() || undefined,
      emailVerified: false,
      createdAt: now,
      updatedAt: now,
    };
    this.users.push(user);
    this.persist();

    // Generate optional email verification OTP challenge in background
    this.issueOtpChallenge(email, 'EMAIL_VERIFICATION');

    return { ok: true, user: toPublicUser(user), otpDispatched: true };
  }

  public loginCitizen(input: {
    email: string;
    password: string;
  }): { ok: true; user: PublicUser } | { ok: false; status: number; error: string } {
    const email = (input.email || '').trim().toLowerCase();
    const password = input.password || '';
    if (!EMAIL_REGEX.test(email) || !password) {
      return { ok: false, status: 400, error: 'Email and password are required.' };
    }

    const user = this.findUserByEmail(email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return { ok: false, status: 401, error: 'Invalid email address or password.' };
    }
    if (user.status === 'SUSPENDED') {
      return { ok: false, status: 403, error: 'This account has been suspended. Contact support.' };
    }
    if (user.role === 'AUTHORITY' || user.role === 'ADMIN') {
      return {
        ok: false,
        status: 403,
        error: 'Authority personnel must sign in via the Command Center Authority Portal.',
      };
    }

    return { ok: true, user: toPublicUser(user) };
  }

  public requestAuthorityAccess(input: {
    fullName: string;
    email: string;
    password: string;
    department: string;
    employeeId: string;
    stateJurisdiction: string;
    termsAccepted: boolean;
  }): { ok: true; user: PublicUser } | { ok: false; status: number; error: string } {
    const fullName = (input.fullName || '').trim();
    const email = (input.email || '').trim().toLowerCase();
    const department = (input.department || '').trim();
    const employeeId = (input.employeeId || '').trim();
    const stateJurisdiction = (input.stateJurisdiction || '').trim();
    const password = input.password || '';

    if (fullName.length < 2) {
      return { ok: false, status: 400, error: 'Officer full name is required.' };
    }
    if (!EMAIL_REGEX.test(email)) {
      return { ok: false, status: 400, error: 'Valid official email address is required.' };
    }
    if (department.length < 2 || employeeId.length < 3 || stateJurisdiction.length < 2) {
      return {
        ok: false,
        status: 400,
        error: 'Department/agency, official Employee ID, and jurisdiction state/UT are required.',
      };
    }
    const strength = validatePasswordStrength(password);
    if (!strength.valid) {
      return { ok: false, status: 400, error: strength.reason || 'Weak password.' };
    }
    if (!input.termsAccepted) {
      return { ok: false, status: 400, error: 'Agency compliance and terms acknowledgement is required.' };
    }
    if (this.findUserByEmail(email)) {
      return {
        ok: false,
        status: 409,
        error: 'An account or onboarding request already exists for this official email.',
      };
    }

    const now = new Date().toISOString();
    const userId = `auth-${crypto.randomBytes(5).toString('hex')}`;
    const authorityUser: StoredUser = {
      id: userId,
      fullName,
      email,
      passwordHash: hashPassword(password),
      role: 'AUTHORITY',
      status: 'ACTIVE',
      department,
      employeeId,
      stateLocation: stateJurisdiction,
      emailVerified: false,
      createdAt: now,
      updatedAt: now,
    };

    this.users.push(authorityUser);
    this.persist();
    this.issueOtpChallenge(email, 'EMAIL_VERIFICATION');

    return { ok: true, user: toPublicUser(authorityUser) };
  }

  public signupAuthority(input: {
    fullName: string;
    email: string;
    password: string;
    department: string;
    employeeId: string;
    stateJurisdiction: string;
    termsAccepted: boolean;
  }): { ok: true; user: PublicUser } | { ok: false; status: number; error: string } {
    return this.requestAuthorityAccess(input);
  }

  public loginAuthority(input: {
    email: string;
    password: string;
    department?: string;
  }):
    | { ok: true; user: PublicUser }
    | { ok: false; status: number; code?: string; error: string } {
    const email = (input.email || '').trim().toLowerCase();
    const password = input.password || '';
    const department = (input.department || '').trim();

    if (!EMAIL_REGEX.test(email) || !password) {
      return { ok: false, status: 400, error: 'Official email and password are required.' };
    }

    const user = this.findUserByEmail(email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return { ok: false, status: 401, error: 'Invalid official credentials.' };
    }

    if (user.role === 'CITIZEN') {
      return {
        ok: false,
        status: 403,
        code: 'ROLE_FORBIDDEN',
        error: 'Citizen accounts do not have clearance for the Authority Command Center.',
      };
    }

    if (user.status === 'PENDING_APPROVAL') {
      return {
        ok: false,
        status: 403,
        code: 'PENDING_APPROVAL',
        error: 'Access pending verification. Your agency onboarding request requires administrator approval before sign-in.',
      };
    }

    if (user.status === 'SUSPENDED') {
      return {
        ok: false,
        status: 403,
        code: 'SUSPENDED',
        error: 'Operator clearance has been suspended by an administrator.',
      };
    }

    if (department && user.department && !user.department.toLowerCase().includes(department.toLowerCase())) {
      return {
        ok: false,
        status: 401,
        error: 'Department selection does not match registered agency clearance.',
      };
    }

    return { ok: true, user: toPublicUser(user) };
  }

  public listPendingAuthorityRequests(): AuthorityAccessRequest[] {
    return this.authorityRequests.filter((r) => r.status === 'PENDING_APPROVAL');
  }

  public approveAuthorityRequest(
    requestId: string,
    reviewerEmail: string,
    decision: 'APPROVED' | 'REJECTED' = 'APPROVED'
  ): { ok: true; request: AuthorityAccessRequest; user: PublicUser } | { ok: false; status: number; error: string } {
    const reqRecord = this.authorityRequests.find((r) => r.id === requestId);
    if (!reqRecord) {
      return { ok: false, status: 404, error: 'Onboarding request not found.' };
    }
    const targetUser = this.findUserById(reqRecord.userId);
    if (!targetUser) {
      return { ok: false, status: 404, error: 'Target operator account missing.' };
    }
    const now = new Date().toISOString();
    reqRecord.status = decision;
    reqRecord.reviewedAt = now;
    reqRecord.reviewedBy = reviewerEmail;
    targetUser.status = decision === 'APPROVED' ? 'ACTIVE' : 'SUSPENDED';
    targetUser.emailVerified = decision === 'APPROVED';
    targetUser.updatedAt = now;
    this.persist();
    return { ok: true, request: reqRecord, user: toPublicUser(targetUser) };
  }

  public issueOtpChallenge(
    emailRaw: string,
    purpose: 'PASSWORD_RESET' | 'EMAIL_VERIFICATION'
  ): { ok: true; cooldownRemainingSec: number; dispatched: boolean } | { ok: false; status: number; error: string; cooldownRemainingSec?: number } {
    const email = emailRaw.trim().toLowerCase();
    if (!EMAIL_REGEX.test(email)) {
      return { ok: false, status: 400, error: 'Please enter a valid email address.' };
    }

    const key = `${purpose}:${email}`;
    const nowMs = Date.now();
    const existing = this.otpChallenges.get(key);
    if (existing && nowMs - existing.lastSentAtMs < OTP_RESEND_COOLDOWN_MS) {
      const remaining = Math.ceil((OTP_RESEND_COOLDOWN_MS - (nowMs - existing.lastSentAtMs)) / 1000);
      return {
        ok: false,
        status: 429,
        cooldownRemainingSec: remaining,
        error: `Please wait ${remaining}s before requesting another verification code.`,
      };
    }

    const user = this.findUserByEmail(email);
    if (!user) {
      // Non-enumerating response: don't reveal account absence, still record cooldown locally for same key
      this.otpChallenges.set(key, {
        email,
        purpose,
        codeHash: hashSha256(crypto.randomBytes(12).toString('hex')),
        expiresAtMs: nowMs + OTP_TTL_MS,
        lastSentAtMs: nowMs,
        attempts: 0,
      });
      return { ok: true, cooldownRemainingSec: 60, dispatched: false };
    }

    const code = String(crypto.randomInt(100000, 1000000));
    this.otpChallenges.set(key, {
      email,
      purpose,
      codeHash: hashSha256(`${email}:${purpose}:${code}`),
      expiresAtMs: nowMs + OTP_TTL_MS,
      lastSentAtMs: nowMs,
      attempts: 0,
    });

    if (this.onOtpDispatch) {
      this.onOtpDispatch({ email, code, purpose });
    } else {
      console.info(`[AegisAI Auth OTP] ${purpose} code for ${email}: ${code} (valid 10m)`);
    }

    return { ok: true, cooldownRemainingSec: 60, dispatched: true };
  }

  public verifyOtpChallenge(input: {
    email: string;
    code: string;
    purpose: 'PASSWORD_RESET' | 'EMAIL_VERIFICATION';
  }):
    | { ok: true; resetToken?: string; user?: PublicUser }
    | { ok: false; status: number; error: string } {
    const email = (input.email || '').trim().toLowerCase();
    const code = (input.code || '').trim();
    if (!EMAIL_REGEX.test(email) || !/^\d{6}$/.test(code)) {
      return { ok: false, status: 400, error: 'Enter a valid email address and 6-digit verification code.' };
    }

    const key = `${input.purpose}:${email}`;
    const record = this.otpChallenges.get(key);
    if (!record) {
      return { ok: false, status: 400, error: 'No active verification code found. Request a new code.' };
    }

    if (Date.now() > record.expiresAtMs) {
      this.otpChallenges.delete(key);
      return { ok: false, status: 400, error: 'Verification code has expired. Request a new code.' };
    }

    record.attempts += 1;
    if (record.attempts > MAX_OTP_ATTEMPTS) {
      this.otpChallenges.delete(key);
      return { ok: false, status: 429, error: 'Too many invalid attempts. Please request a new code.' };
    }

    const expected = hashSha256(`${email}:${input.purpose}:${code}`);
    if (expected.length !== record.codeHash.length || !crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(record.codeHash))) {
      return { ok: false, status: 400, error: 'Invalid verification code. Please check and try again.' };
    }

    const user = this.findUserByEmail(email);
    if (!user) {
      return { ok: false, status: 400, error: 'Invalid verification code.' };
    }

    if (input.purpose === 'EMAIL_VERIFICATION') {
      user.emailVerified = true;
      user.updatedAt = new Date().toISOString();
      this.otpChallenges.delete(key);
      this.persist();
      return { ok: true, user: toPublicUser(user) };
    }

    // PASSWORD_RESET: exchange verified OTP for single-use resetToken valid 10 minutes
    const resetToken = crypto.randomBytes(24).toString('hex');
    record.resetTokenHash = hashSha256(resetToken);
    record.resetExpiresAtMs = Date.now() + OTP_TTL_MS;
    return { ok: true, resetToken };
  }

  public completePasswordReset(input: {
    email: string;
    resetToken: string;
    newPassword: string;
  }): { ok: true } | { ok: false; status: number; error: string } {
    const email = (input.email || '').trim().toLowerCase();
    const key = `PASSWORD_RESET:${email}`;
    const record = this.otpChallenges.get(key);

    if (!record || !record.resetTokenHash || !record.resetExpiresAtMs) {
      return { ok: false, status: 400, error: 'Verification session expired. Request a new reset code.' };
    }
    if (Date.now() > record.resetExpiresAtMs) {
      this.otpChallenges.delete(key);
      return { ok: false, status: 400, error: 'Reset session expired. Request a new reset code.' };
    }
    const providedHash = hashSha256(input.resetToken || '');
    if (
      providedHash.length !== record.resetTokenHash.length ||
      !crypto.timingSafeEqual(Buffer.from(providedHash), Buffer.from(record.resetTokenHash))
    ) {
      return { ok: false, status: 403, error: 'Invalid password reset authorization token.' };
    }

    const strength = validatePasswordStrength(input.newPassword);
    if (!strength.valid) {
      return { ok: false, status: 400, error: strength.reason || 'Weak password.' };
    }

    const user = this.findUserByEmail(email);
    if (!user) {
      return { ok: false, status: 404, error: 'Account not found.' };
    }

    user.passwordHash = hashPassword(input.newPassword);
    user.emailVerified = true;
    user.updatedAt = new Date().toISOString();
    this.otpChallenges.delete(key);
    this.persist();
    return { ok: true };
  }

  public createSessionCookieValue(user: PublicUser, rememberMe: boolean): { value: string; maxAgeSec: number } {
    const nowSec = Math.floor(Date.now() / 1000);
    const maxAgeSec =
      user.role === 'AUTHORITY' || user.role === 'ADMIN'
        ? rememberMe
          ? AUTHORITY_REMEMBER_TTL_SEC
          : AUTHORITY_TTL_SEC
        : rememberMe
          ? REMEMBER_ME_TTL_SEC
          : DEFAULT_CITIZEN_TTL_SEC;

    const token = signSessionToken(
      {
        sub: user.id,
        email: user.email,
        role: user.role,
        status: user.status,
        iat: nowSec,
        exp: nowSec + maxAgeSec,
      },
      this.sessionSecret
    );
    return { value: token, maxAgeSec };
  }

  public resolveAuthenticatedUser(req: Request): PublicUser | null {
    const cookies = parseCookies(req.headers.cookie);
    const token = cookies[SESSION_COOKIE_NAME];
    if (!token) return null;
    const payload = verifySessionToken(token, this.sessionSecret);
    if (!payload) return null;
    const user = this.findUserById(payload.sub);
    if (!user || user.status !== 'ACTIVE') return null;
    return toPublicUser(user);
  }

  public setSessionCookie(res: Response, user: PublicUser, rememberMe: boolean): void {
    const { value, maxAgeSec } = this.createSessionCookieValue(user, rememberMe);
    const flags = [
      `${SESSION_COOKIE_NAME}=${encodeURIComponent(value)}`,
      'HttpOnly',
      'Path=/',
      'SameSite=Lax',
      `Max-Age=${maxAgeSec}`,
    ];
    if (this.isProduction) flags.push('Secure');
    res.setHeader('Set-Cookie', flags.join('; '));
  }

  public clearSessionCookie(res: Response): void {
    const flags = [
      `${SESSION_COOKIE_NAME}=`,
      'HttpOnly',
      'Path=/',
      'SameSite=Lax',
      'Max-Age=0',
    ];
    if (this.isProduction) flags.push('Secure');
    res.setHeader('Set-Cookie', flags.join('; '));
  }
}

export function createAuthMiddleware(authService: AuthService) {
  const requireAuth = (req: AuthRequest, res: Response, next: NextFunction) => {
    const user = authService.resolveAuthenticatedUser(req);
    if (!user) {
      res.status(401).json({ ok: false, error: 'Authentication required.' });
      return;
    }
    req.authUser = user;
    next();
  };

  const requireRole = (allowedRoles: ServerUserRole[]) => {
    return (req: AuthRequest, res: Response, next: NextFunction) => {
      const user = req.authUser ?? authService.resolveAuthenticatedUser(req);
      if (!user) {
        res.status(401).json({ ok: false, error: 'Authentication required.' });
        return;
      }
      req.authUser = user;
      if (!allowedRoles.includes(user.role)) {
        res.status(403).json({
          ok: false,
          error: 'Insufficient clearance for this operational endpoint.',
        });
        return;
      }
      next();
    };
  };

  return { requireAuth, requireRole };
}

export function createAuthRouter(authService: AuthService): Router {
  const router = express.Router();
  const { requireAuth, requireRole } = createAuthMiddleware(authService);

  router.get('/providers', (_req, res) => {
    const googleEnabled = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
    res.json({
      ok: true,
      googleOAuthEnabled: googleEnabled,
      authoritySsoLabel: 'Agency SSO Gateway',
      authoritySsoEnabled: false,
    });
  });

  router.get('/me', (req, res) => {
    const user = authService.resolveAuthenticatedUser(req);
    if (!user) {
      res.json({ ok: true, authenticated: false, user: null });
      return;
    }
    res.json({ ok: true, authenticated: true, user });
  });

  router.post('/citizen/signup', (req, res) => {
    const result = authService.signupCitizen({
      fullName: req.body?.fullName,
      email: req.body?.email,
      password: req.body?.password,
      phone: req.body?.phone,
      stateLocation: req.body?.stateLocation,
      termsAccepted: Boolean(req.body?.termsAccepted),
    });

    if (!result.ok) {
      res.status(result.status).json({ ok: false, error: result.error });
      return;
    }

    authService.setSessionCookie(res, result.user, Boolean(req.body?.rememberMe));
    res.status(201).json({
      ok: true,
      user: result.user,
      otpDispatched: result.otpDispatched,
    });
  });

  router.post('/citizen/login', (req, res) => {
    const result = authService.loginCitizen({
      email: req.body?.email,
      password: req.body?.password,
    });

    if (!result.ok) {
      res.status(result.status).json({ ok: false, error: result.error });
      return;
    }

    authService.setSessionCookie(res, result.user, Boolean(req.body?.rememberMe));
    res.json({ ok: true, user: result.user });
  });

  router.post('/authority/signup', (req, res) => {
    const result = authService.signupAuthority({
      fullName: req.body?.fullName,
      email: req.body?.email,
      password: req.body?.password,
      department: req.body?.department,
      employeeId: req.body?.employeeId,
      stateJurisdiction: req.body?.stateJurisdiction,
      termsAccepted: Boolean(req.body?.termsAccepted),
    });

    if (!result.ok) {
      res.status(result.status).json({ ok: false, error: result.error });
      return;
    }

    authService.setSessionCookie(res, result.user, Boolean(req.body?.rememberDevice));
    res.status(201).json({ ok: true, user: result.user });
  });

  router.post('/authority/login', (req, res) => {
    const result = authService.loginAuthority({
      email: req.body?.email,
      password: req.body?.password,
      department: req.body?.department,
    });

    if (!result.ok) {
      res.status(result.status).json({ ok: false, code: result.code, error: result.error });
      return;
    }

    authService.setSessionCookie(res, result.user, Boolean(req.body?.rememberDevice));
    res.json({ ok: true, user: result.user });
  });

  router.post('/forgot-password', (req, res) => {
    const email = typeof req.body?.email === 'string' ? req.body.email : '';
    const result = authService.issueOtpChallenge(email, 'PASSWORD_RESET');
    if (!result.ok) {
      res.status(result.status).json({
        ok: false,
        error: result.error,
        cooldownRemainingSec: result.cooldownRemainingSec,
      });
      return;
    }
    res.json({
      ok: true,
      cooldownRemainingSec: result.cooldownRemainingSec,
      message:
        'If an AegisAI account matches this email, a 6-digit verification code has been dispatched (expires in 10 minutes).',
    });
  });

  router.post('/otp/resend', (req, res) => {
    const email = typeof req.body?.email === 'string' ? req.body.email : '';
    const purpose =
      req.body?.purpose === 'EMAIL_VERIFICATION' ? 'EMAIL_VERIFICATION' : 'PASSWORD_RESET';
    const result = authService.issueOtpChallenge(email, purpose);
    if (!result.ok) {
      res.status(result.status).json({
        ok: false,
        error: result.error,
        cooldownRemainingSec: result.cooldownRemainingSec,
      });
      return;
    }
    res.json({
      ok: true,
      cooldownRemainingSec: result.cooldownRemainingSec,
      message: 'A new 6-digit verification code has been sent.',
    });
  });

  router.post('/verify-otp', (req, res) => {
    const purpose =
      req.body?.purpose === 'EMAIL_VERIFICATION' ? 'EMAIL_VERIFICATION' : 'PASSWORD_RESET';
    const result = authService.verifyOtpChallenge({
      email: req.body?.email,
      code: req.body?.code,
      purpose,
    });

    if (!result.ok) {
      res.status(result.status).json({ ok: false, error: result.error });
      return;
    }

    if (result.user) {
      authService.setSessionCookie(res, result.user, false);
    }

    res.json({
      ok: true,
      verified: true,
      resetToken: result.resetToken,
      user: result.user,
    });
  });

  router.post('/reset-password', (req, res) => {
    const result = authService.completePasswordReset({
      email: req.body?.email,
      resetToken: req.body?.resetToken,
      newPassword: req.body?.newPassword,
    });
    if (!result.ok) {
      res.status(result.status).json({ ok: false, error: result.error });
      return;
    }
    res.json({ ok: true, message: 'Password updated successfully. You may now sign in.' });
  });

  router.post('/logout', (_req, res) => {
    authService.clearSessionCookie(res);
    res.json({ ok: true });
  });

  router.get('/authority/pending', requireAuth, requireRole(['ADMIN', 'AUTHORITY']), (_req, res) => {
    res.json({
      ok: true,
      items: authService.listPendingAuthorityRequests(),
    });
  });

  router.post(
    '/authority/approve',
    requireAuth,
    requireRole(['ADMIN']),
    (req: AuthRequest, res: Response) => {
      const requestId = typeof req.body?.requestId === 'string' ? req.body.requestId : '';
      const decision = req.body?.decision === 'REJECTED' ? 'REJECTED' : 'APPROVED';
      const result = authService.approveAuthorityRequest(
        requestId,
        req.authUser?.email || 'admin',
        decision
      );
      if (!result.ok) {
        res.status(result.status).json({ ok: false, error: result.error });
        return;
      }
      res.json({ ok: true, request: result.request, user: result.user });
    }
  );

  return router;
}
