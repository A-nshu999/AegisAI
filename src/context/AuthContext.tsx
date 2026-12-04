import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  apiAuthorityLogin,
  apiAuthoritySignup,
  apiCitizenLogin,
  apiCitizenSignup,
  apiForgotPassword,
  apiLogout,
  apiResendOtp,
  apiResetPassword,
  apiVerifyOtp,
  fetchAuthProviders,
  fetchCurrentSession,
  type AuthActionResult,
  type AuthProvidersInfo,
  type AuthUser,
} from '@/services/authApi';

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isAuthority: boolean;
  isCitizen: boolean;
  loading: boolean;
  providers: AuthProvidersInfo;
  refreshSession: () => Promise<void>;
  loginCitizen: (payload: {
    email: string;
    password: string;
    rememberMe?: boolean;
  }) => Promise<AuthActionResult<AuthUser>>;
  signupCitizen: (payload: {
    fullName: string;
    email: string;
    password: string;
    phone?: string;
    stateLocation?: string;
    termsAccepted: boolean;
    rememberMe?: boolean;
  }) => Promise<AuthActionResult<AuthUser>>;
  loginAuthority: (payload: {
    email: string;
    password: string;
    department?: string;
    rememberDevice?: boolean;
  }) => Promise<AuthActionResult<AuthUser>>;
  signupAuthority: (payload: {
    fullName: string;
    email: string;
    password: string;
    department: string;
    employeeId: string;
    stateJurisdiction: string;
    termsAccepted: boolean;
    rememberDevice?: boolean;
  }) => Promise<AuthActionResult<AuthUser>>;
  requestPasswordReset: (email: string) => Promise<AuthActionResult<null>>;
  resendOtp: (
    email: string,
    purpose: 'PASSWORD_RESET' | 'EMAIL_VERIFICATION'
  ) => Promise<AuthActionResult<null>>;
  verifyOtp: (payload: {
    email: string;
    code: string;
    purpose: 'PASSWORD_RESET' | 'EMAIL_VERIFICATION';
  }) => Promise<AuthActionResult<{ resetToken?: string; user?: AuthUser }>>;
  completePasswordReset: (payload: {
    email: string;
    resetToken: string;
    newPassword: string;
  }) => Promise<AuthActionResult<null>>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [providers, setProviders] = useState<AuthProvidersInfo>({
    googleOAuthEnabled: false,
    authoritySsoLabel: 'Agency SSO Gateway',
    authoritySsoEnabled: false,
  });

  const refreshSession = useCallback(async () => {
    try {
      const [sess, prov] = await Promise.all([fetchCurrentSession(), fetchAuthProviders()]);
      setUser(sess.authenticated ? sess.user : null);
      setProviders(prov);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  const loginCitizen = useCallback(
    async (payload: { email: string; password: string; rememberMe?: boolean }) => {
      const res = await apiCitizenLogin(payload);
      if (res.ok && res.data) {
        setUser(res.data);
      }
      return res;
    },
    []
  );

  const signupCitizen = useCallback(
    async (payload: {
      fullName: string;
      email: string;
      password: string;
      phone?: string;
      stateLocation?: string;
      termsAccepted: boolean;
      rememberMe?: boolean;
    }) => {
      const res = await apiCitizenSignup(payload);
      if (res.ok && res.data) {
        setUser(res.data);
      }
      return res;
    },
    []
  );

  const loginAuthority = useCallback(
    async (payload: {
      email: string;
      password: string;
      department?: string;
      rememberDevice?: boolean;
    }) => {
      const res = await apiAuthorityLogin(payload);
      if (res.ok && res.data) {
        setUser(res.data);
      }
      return res;
    },
    []
  );

  const signupAuthority = useCallback(
    async (payload: {
      fullName: string;
      email: string;
      password: string;
      department: string;
      employeeId: string;
      stateJurisdiction: string;
      termsAccepted: boolean;
      rememberDevice?: boolean;
    }) => {
      const res = await apiAuthoritySignup(payload);
      if (res.ok && res.data) {
        setUser(res.data);
      }
      return res;
    },
    []
  );

  const requestPasswordReset = useCallback(async (email: string) => {
    return apiForgotPassword(email);
  }, []);

  const resendOtp = useCallback(
    async (email: string, purpose: 'PASSWORD_RESET' | 'EMAIL_VERIFICATION') => {
      return apiResendOtp(email, purpose);
    },
    []
  );

  const verifyOtp = useCallback(
    async (payload: {
      email: string;
      code: string;
      purpose: 'PASSWORD_RESET' | 'EMAIL_VERIFICATION';
    }) => {
      const res = await apiVerifyOtp(payload);
      if (res.ok && res.data?.user) {
        setUser(res.data.user);
      }
      return res;
    },
    []
  );

  const completePasswordReset = useCallback(
    async (payload: { email: string; resetToken: string; newPassword: string }) => {
      return apiResetPassword(payload);
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      await apiLogout();
    } finally {
      setUser(null);
    }
  }, []);

  const isAuthority = Boolean(
    user && user.status === 'ACTIVE' && (user.role === 'AUTHORITY' || user.role === 'ADMIN')
  );
  const isCitizen = Boolean(user && user.status === 'ACTIVE' && user.role === 'CITIZEN');

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user && user.status === 'ACTIVE'),
        isAuthority,
        isCitizen,
        loading,
        providers,
        refreshSession,
        loginCitizen,
        signupCitizen,
        loginAuthority,
        signupAuthority,
        requestPasswordReset,
        resendOtp,
        verifyOtp,
        completePasswordReset,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
