'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

export interface AuthUser {
  id?: string;
  name: string;
  email: string;
  role: string;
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
  district?: string;
  phone?: string;
}

export interface AuthResponse {
  success: boolean;
  message?: string;
}

export interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<AuthResponse>;
  register: (payload: RegisterPayload) => Promise<AuthResponse>;
  logout: () => void;
  setDemoSession: (demoUser: AuthUser) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const TOKEN_KEY = 'reliefgrid_auth_token';
const USER_KEY = 'reliefgrid_auth_user';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  // Deterministic initial state for both SSR and initial client hydration pass
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Load persisted auth state strictly inside useEffect after mount
  useEffect(() => {
    try {
      if (typeof window !== 'undefined') {
        const storedToken = localStorage.getItem(TOKEN_KEY);
        const storedUser = localStorage.getItem(USER_KEY);
        if (storedToken && storedUser) {
          const parsedUser = JSON.parse(storedUser);
          setToken(storedToken);
          setUser(parsedUser);
        }
      }
    } catch (error) {
      console.error('Failed to restore auth session from localStorage:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<AuthResponse> => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
      const res = await fetch(`${apiUrl}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const data = await res.json();

      if (res.ok && data.success && data.token && data.user) {
        setToken(data.token);
        setUser(data.user);

        if (typeof window !== 'undefined') {
          localStorage.setItem(TOKEN_KEY, data.token);
          localStorage.setItem(USER_KEY, JSON.stringify(data.user));
        }

        return { success: true, message: data.message || 'Login successful' };
      }

      return {
        success: false,
        message: data.message || 'Invalid credentials. Please verify your email and password.',
      };
    } catch (error) {
      console.error('Auth login error:', error);
      return {
        success: false,
        message: 'Unable to connect to authentication server. Please ensure relief-grid-server is running on port 5000.',
      };
    }
  }, []);

  const register = useCallback(async (payload: RegisterPayload): Promise<AuthResponse> => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
      const res = await fetch(`${apiUrl}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: payload.name.trim(),
          email: payload.email.trim(),
          password: payload.password,
          role: payload.role ? payload.role.toLowerCase() : 'coordinator',
          district: payload.district || 'National HQ',
          phone: payload.phone || '',
        }),
      });

      const data = await res.json();

      if (res.ok && data.success && data.token && data.user) {
        setToken(data.token);
        setUser(data.user);

        if (typeof window !== 'undefined') {
          localStorage.setItem(TOKEN_KEY, data.token);
          localStorage.setItem(USER_KEY, JSON.stringify(data.user));
        }

        return { success: true, message: data.message || 'Registration successful' };
      }

      return {
        success: false,
        message: data.message || 'Registration failed. Please check the entered details.',
      };
    } catch (error) {
      console.error('Auth register error:', error);
      return {
        success: false,
        message: 'Unable to connect to authentication server. Please ensure relief-grid-server is running on port 5000.',
      };
    }
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    }
  }, []);

  const setDemoSession = useCallback((demoUser: AuthUser) => {
    const fakeToken = `demo_jwt_token_${Date.now()}`;
    setToken(fakeToken);
    setUser(demoUser);
    if (typeof window !== 'undefined') {
      localStorage.setItem(TOKEN_KEY, fakeToken);
      localStorage.setItem(USER_KEY, JSON.stringify(demoUser));
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        setDemoSession,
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
