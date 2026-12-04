import { describe, expect, it } from 'vitest';
import { DISASTER_CATEGORY_LIST, DISASTER_STYLES } from '@/config/disasterStyles';
import { ALL_INDIA_REGION, getStates, getUnionTerritories, INDIAN_REGIONS } from '@/config/regions';
import { ROUTE_STYLES } from '@/config/routeStyles';
import { runFunctionalTestSuite } from '@/services/functionalTests';
import { validateAndNormalizeIncident, validateCoordinates } from '@/services/preprocessing';
import { queryRagAssistant } from '@/services/ragKnowledgeBase';
import { evaluatePasswordStrength } from '@/services/authApi';
import {
  AuthService,
  hashPassword,
  verifyPassword,
  signSessionToken,
  verifySessionToken,
} from '../../server/auth';

describe('AegisAI India-Wide Configuration', () => {
  it('covers all 28 States and 8 Union Territories with All India default', () => {
    expect(ALL_INDIA_REGION.id).toBe('all-india');
    expect(ALL_INDIA_REGION.code).toBe('IND');
    expect(getStates()).toHaveLength(28);
    expect(getUnionTerritories()).toHaveLength(8);
    expect(INDIAN_REGIONS).toHaveLength(36);
  });

  it('defines all 12 disaster categories with exact spec colours', () => {
    expect(DISASTER_CATEGORY_LIST).toHaveLength(12);
    expect(DISASTER_STYLES.earthquake.color).toBe('#C084FC');
    expect(DISASTER_STYLES.flood.color).toBe('#168BFF');
    expect(DISASTER_STYLES.cyclone.color).toBe('#EC4899');
    expect(DISASTER_STYLES.wildfire.color).toBe('#FF4D24');
  });

  it('defines distinct colours and line styles for all 4 evacuation/rescue routes', () => {
    expect(ROUTE_STYLES.citizen_primary.color).toBe('#22C55E');
    expect(ROUTE_STYLES.citizen_primary.casingColor).toBe('#F8FBFF');
    expect(ROUTE_STYLES.citizen_alternate.color).toBe('#86EFAC');
    expect(ROUTE_STYLES.citizen_alternate.dashArray).toBeTruthy();
    expect(ROUTE_STYLES.rescue_primary.color).toBe('#3B82F6');
    expect(ROUTE_STYLES.rescue_alternate.color).toBe('#A78BFA');
    expect(ROUTE_STYLES.rescue_alternate.dashArray).toBeTruthy();
  });
});

describe('Preprocessing, Validation & Report Functional Tests (TC-01..TC-12)', () => {
  it('rejects null-island and out-of-range coordinates', () => {
    expect(validateCoordinates(0, 0).valid).toBe(false);
    expect(validateCoordinates(92, 77).valid).toBe(false);
    expect(validateCoordinates(28.6139, 77.209).withinIndia).toBe(true);
  });

  it('rejects missing mandatory fields and normalizes valid Indian reports', () => {
    const bad = validateAndNormalizeIncident({ title: '', category: 'flood', lat: 20, lon: 78, source: '' });
    expect(bad.ok).toBe(false);
    expect(bad.errors.length).toBeGreaterThanOrEqual(2);

    const good = validateAndNormalizeIncident({
      title: 'Kochi Tidal Flooding Near Harbour',
      category: 'flood',
      severity: 'HIGH',
      lat: 9.9816,
      lon: 76.2999,
      source: 'Unit Test',
    });
    expect(good.ok).toBe(true);
    expect(good.data?.regionCode).toBe('KL');
  });

  it('passes all 12 functional test cases (TC-01 to TC-12) offline mode', async () => {
    const results = await runFunctionalTestSuite({ liveNetwork: false });
    expect(results).toHaveLength(12);
    for (const r of results) {
      expect(r.status).toBe('PASS');
    }
  });

  it('RAG Assistant refuses to fabricate local district officer phone numbers', () => {
    const res = queryRagAssistant(
      'Give me the local district officer phone number for Chamoli',
      'Uttarakhand (UK)',
      '1 event active'
    );
    expect(res.declinedUnverifiedContact).toBe(true);
    expect(res.structuredSummary).toContain('112');
  });
});

describe('Authentication, Password Hashing, OTP Recovery & Authority RBAC', () => {
  it('evaluates password strength accurately on the frontend helper', () => {
    expect(evaluatePasswordStrength('').score).toBe(0);
    expect(evaluatePasswordStrength('weak').score).toBe(1);
    expect(evaluatePasswordStrength('Strong123').score).toBeGreaterThanOrEqual(3);
    expect(evaluatePasswordStrength('Aegis!Secure2026').score).toBe(4);
  });

  it('hashes passwords with unique per-user salts and signs tamper-proof session tokens', () => {
    const h1 = hashPassword('Rescue@2026');
    const h2 = hashPassword('Rescue@2026');
    expect(h1).not.toBe(h2);
    expect(verifyPassword('Rescue@2026', h1)).toBe(true);
    expect(verifyPassword('WrongPass1!', h1)).toBe(false);

    const secret = 'unit-test-session-secret-0123456789abcdef';
    const token = signSessionToken(
      {
        sub: 'u-1',
        email: 'ops@ndma.gov.in',
        role: 'AUTHORITY',
        status: 'ACTIVE',
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + 3600,
      },
      secret
    );
    expect(verifySessionToken(token, secret)?.role).toBe('AUTHORITY');
    // Tampering payload invalidates signature
    const tampered = `${token.slice(0, -4)}AAAA`;
    expect(verifySessionToken(tampered, secret)).toBeNull();
  });

  it('enforces Citizen registration, duplicate rejection, and Authority route blocking', () => {
    const auth = new AuthService({ storeFilePath: null });
    const signup = auth.signupCitizen({
      fullName: 'Meera Nair',
      email: 'meera.nair@example.in',
      password: 'Citizen@2026',
      phone: '+91 9811122233',
      stateLocation: 'Kerala (State)',
      termsAccepted: true,
    });
    expect(signup.ok).toBe(true);
    if (signup.ok) {
      expect(signup.user.role).toBe('CITIZEN');
      expect(signup.user.status).toBe('ACTIVE');
    }

    const dup = auth.signupCitizen({
      fullName: 'Meera Clone',
      email: 'meera.nair@example.in',
      password: 'Citizen@2026',
      termsAccepted: true,
    });
    expect(dup.ok).toBe(false);

    // Citizen cannot authenticate against Authority Command Center
    const authLogin = auth.loginAuthority({
      email: 'meera.nair@example.in',
      password: 'Citizen@2026',
    });
    expect(authLogin.ok).toBe(false);
    if (!authLogin.ok) {
      expect(authLogin.code).toBe('ROLE_FORBIDDEN');
    }
  });

  it('supports direct Authority signup, immediate active Authority login, and OTP password reset', () => {
    const dispatchedCodes: { email: string; code: string; purpose: string }[] = [];
    const auth = new AuthService({
      storeFilePath: null,
      onOtpDispatch: (info) => dispatchedCodes.push(info),
    });

    const signup = auth.signupAuthority({
      fullName: 'Rajesh Verma',
      email: 'rajesh.verma@sdma.gov.in',
      password: 'Officer@2026',
      department: 'SDMA — State Disaster Management Authority',
      employeeId: 'SDMA-HP-402',
      stateJurisdiction: 'Himachal Pradesh',
      termsAccepted: true,
    });
    expect(signup.ok).toBe(true);
    if (!signup.ok) return;
    expect(signup.user.role).toBe('AUTHORITY');
    expect(signup.user.status).toBe('ACTIVE');

    // Coordinator can immediately sign in via Authority portal
    const allowed = auth.loginAuthority({
      email: 'rajesh.verma@sdma.gov.in',
      password: 'Officer@2026',
    });
    expect(allowed.ok).toBe(true);

    // OTP password reset flow end-to-end (ignore the signup verification code dispatched at index 0)
    const forgot = auth.issueOtpChallenge('rajesh.verma@sdma.gov.in', 'PASSWORD_RESET');
    expect(forgot.ok).toBe(true);
    const resetChallenge = dispatchedCodes.find((d) => d.purpose === 'PASSWORD_RESET');
    expect(resetChallenge).toBeTruthy();
    if (!resetChallenge) return;

    const verified = auth.verifyOtpChallenge({
      email: 'rajesh.verma@sdma.gov.in',
      code: resetChallenge.code,
      purpose: 'PASSWORD_RESET',
    });
    expect(verified.ok).toBe(true);
    if (!verified.ok || !verified.resetToken) return;

    const reset = auth.completePasswordReset({
      email: 'rajesh.verma@sdma.gov.in',
      resetToken: verified.resetToken,
      newPassword: 'OfficerUpdated@2026',
    });
    expect(reset.ok).toBe(true);

    const postResetLogin = auth.loginAuthority({
      email: 'rajesh.verma@sdma.gov.in',
      password: 'OfficerUpdated@2026',
    });
    expect(postResetLogin.ok).toBe(true);
  });
});
