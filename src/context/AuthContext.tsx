'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  authApi,
  getStoredToken,
  setStoredToken,
  getStoredUser,
  setStoredUser,
  clearAuthStorage,
  subscribeAuthCleared,
} from '@/lib/api';

export interface AuthUser {
  id?: string;
  name: string;
  email: string;
  role: string;
  organizationId?: string;
  district?: string;
  phone?: string;
  badge?: string;
  avatar?: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role?: string;
  organizationId?: string;
  district?: string;
  phone?: string;
}

export interface AuthResponse {
  success: boolean;
  message?: string;
  token?: string;
  user?: AuthUser;
}

export interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<AuthResponse>;
  register: (payload: RegisterPayload) => Promise<AuthResponse>;
  demoLogin: (credentials: RegisterPayload) => Promise<AuthResponse>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  // Deterministic initial state for both SSR and initial client hydration pass
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Sync local state when auth storage is cleared (logout or 401 response)
  useEffect(() => {
    return subscribeAuthCleared(() => {
      setToken(null);
      setUser(null);
    });
  }, []);

  // Restore and verify persisted JWT session strictly inside useEffect after mount
  useEffect(() => {
    let active = true;

    async function restoreSession() {
      const storedToken = getStoredToken();
      if (!storedToken) {
        if (active) setLoading(false);
        return;
      }

      const cachedUser = getStoredUser<AuthUser>();
      if (cachedUser && active) {
        setToken(storedToken);
        setUser(cachedUser);
      }

      try {
        const res = await authApi.me(storedToken);
        if (!active) return;

        if (res.ok && res.data.success && res.data.user) {
          setToken(storedToken);
          setUser(res.data.user);
          setStoredUser(res.data.user);
        } else if (res.status === 401) {
          clearAuthStorage();
          setToken(null);
          setUser(null);
        }
      } catch {
        // Backend unreachable: retain cached session only if token & cached user exist
      } finally {
        if (active) setLoading(false);
      }
    }

    restoreSession();

    return () => {
      active = false;
    };
  }, []);

  const persistSession = useCallback((nextToken: string, nextUser: AuthUser) => {
    setToken(nextToken);
    setUser(nextUser);
    setStoredToken(nextToken);
    setStoredUser(nextUser);
  }, []);

  const login = useCallback(
    async (email: string, password: string): Promise<AuthResponse> => {
      try {
        const { ok, data } = await authApi.login(email, password);

        if (ok && data.success && data.token && data.user) {
          persistSession(data.token, data.user);
          return {
            success: true,
            message: data.message || 'Login successful',
            token: data.token,
            user: data.user,
          };
        }

        return {
          success: false,
          message:
            data.message ||
            'Invalid credentials. Please verify your email and password.',
        };
      } catch (error) {
        console.error('Auth login error:', error);
        return {
          success: false,
          message:
            'Unable to connect to authentication server. Please ensure relief-grid-server is running on port 5000.',
        };
      }
    },
    [persistSession]
  );

  const register = useCallback(
    async (payload: RegisterPayload): Promise<AuthResponse> => {
      try {
        const { ok, data } = await authApi.register(payload);

        if (ok && data.success && data.token && data.user) {
          persistSession(data.token, data.user);
          return {
            success: true,
            message: data.message || 'Registration successful',
            token: data.token,
            user: data.user,
          };
        }

        return {
          success: false,
          message:
            data.message || 'Registration failed. Please check the entered details.',
        };
      } catch (error) {
        console.error('Auth register error:', error);
        return {
          success: false,
          message:
            'Unable to connect to authentication server. Please ensure relief-grid-server is running on port 5000.',
        };
      }
    },
    [persistSession]
  );

  const demoLogin = useCallback(
    async (credentials: RegisterPayload): Promise<AuthResponse> => {
      // Try logging in with seeded demo credentials first
      const loginRes = await login(credentials.email, credentials.password);
      if (loginRes.success) {
        return loginRes;
      }

      // If database isn't seeded yet, register the demo account directly
      return register(credentials);
    },
    [login, register]
  );

  const logout = useCallback(() => {
    clearAuthStorage();
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        demoLogin,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
