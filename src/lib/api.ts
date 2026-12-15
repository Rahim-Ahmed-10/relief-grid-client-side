/**
 * ReliefGrid BD - Authenticated API Client Helper
 * Automatically attaches JWT Bearer tokens from localStorage ('reliefgrid_token')
 * and handles 401 Unauthorized session clearing.
 */

export const TOKEN_STORAGE_KEY = 'reliefgrid_token';
export const USER_STORAGE_KEY = 'reliefgrid_user';

const rawApiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
const normalizedBase = rawApiUrl.replace(/\/+$/, '');
export const API_BASE_URL = normalizedBase.endsWith('/api')
  ? normalizedBase
  : `${normalizedBase}/api`;

type AuthClearedListener = () => void;
const authClearedListeners = new Set<AuthClearedListener>();

export function subscribeAuthCleared(listener: AuthClearedListener): () => void {
  authClearedListeners.add(listener);
  return () => {
    authClearedListeners.delete(listener);
  };
}

export function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return (
      localStorage.getItem(TOKEN_STORAGE_KEY) ||
      localStorage.getItem('reliefgrid_auth_token')
    );
  } catch {
    return null;
  }
}

export function setStoredToken(token: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
    localStorage.setItem('reliefgrid_auth_token', token);
  } catch {
    // Ignore storage quota/access errors
  }
}

export function getStoredUser<T = Record<string, unknown>>(): T | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw =
      localStorage.getItem(USER_STORAGE_KEY) ||
      localStorage.getItem('reliefgrid_auth_user');
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function setStoredUser(user: unknown): void {
  if (typeof window === 'undefined') return;
  try {
    const serialized = JSON.stringify(user);
    localStorage.setItem(USER_STORAGE_KEY, serialized);
    localStorage.setItem('reliefgrid_auth_user', serialized);
  } catch {
    // Ignore storage quota/access errors
  }
}

export function clearAuthStorage(): void {
  if (typeof window !== 'undefined') {
    try {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem(USER_STORAGE_KEY);
      localStorage.removeItem('reliefgrid_auth_token');
      localStorage.removeItem('reliefgrid_auth_user');
      localStorage.removeItem('reliefgrid_role');
    } catch {
      // Ignore storage errors
    }
  }
  authClearedListeners.forEach((listener) => {
    try {
      listener();
    } catch {
      // Ignore listener errors
    }
  });
}

export interface ApiRequestOptions extends RequestInit {
  skipAuth?: boolean;
  tokenOverride?: string;
}

export interface ApiResult<T = unknown> {
  ok: boolean;
  status: number;
  data: T & { success?: boolean; message?: string };
}

/**
 * Core fetch wrapper that automatically attaches `Authorization: Bearer <token>`
 * from `localStorage` ('reliefgrid_token') and clears storage on 401 Unauthorized.
 */
export async function apiRequest<T = Record<string, unknown>>(
  endpoint: string,
  options: ApiRequestOptions = {}
): Promise<ApiResult<T>> {
  const { skipAuth = false, tokenOverride, headers: customHeaders, ...rest } = options;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(customHeaders as Record<string, string> | undefined),
  };

  if (!skipAuth) {
    const token = tokenOverride || getStoredToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const response = await fetch(`${API_BASE_URL}${normalizedEndpoint}`, {
    ...rest,
    headers,
  });

  let data: T & { success?: boolean; message?: string };
  try {
    data = await response.json();
  } catch {
    data = { success: false, message: response.statusText } as T & {
      success?: boolean;
      message?: string;
    };
  }

  const isAuthAttempt =
    normalizedEndpoint === '/auth/login' || normalizedEndpoint === '/auth/register';

  if (response.status === 401 && !isAuthAttempt) {
    clearAuthStorage();
  }

  return {
    ok: response.ok,
    status: response.status,
    data,
  };
}

export interface BackendUser {
  id?: string;
  name: string;
  email: string;
  role: string;
  organizationId?: string;
  district?: string;
  phone?: string;
}

export interface BackendAuthPayload {
  success: boolean;
  message?: string;
  token?: string;
  user?: BackendUser;
}

export const authApi = {
  login: (email: string, password: string) =>
    apiRequest<BackendAuthPayload>('/auth/login', {
      method: 'POST',
      skipAuth: true,
      body: JSON.stringify({ email: email.trim(), password }),
    }),

  register: (payload: {
    name: string;
    email: string;
    password: string;
    role?: string;
    organizationId?: string;
    district?: string;
    phone?: string;
  }) =>
    apiRequest<BackendAuthPayload>('/auth/register', {
      method: 'POST',
      skipAuth: true,
      body: JSON.stringify({
        ...payload,
        name: payload.name.trim(),
        email: payload.email.trim(),
        role: payload.role ? payload.role.toUpperCase() : 'VOLUNTEER',
      }),
    }),

  me: (tokenOverride?: string) =>
    apiRequest<{ success: boolean; user?: BackendUser; message?: string }>('/auth/me', {
      method: 'GET',
      tokenOverride,
    }),
};

export const incidentsApi = {
  list: () => apiRequest('/incidents', { method: 'GET' }),
  create: (payload: {
    title: string;
    description: string;
    district: string;
    location?: string;
    severity?: string;
    status?: string;
    affectedPeople?: number;
    reportedAt?: string;
  }) =>
    apiRequest('/incidents', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  update: (id: string, payload: Record<string, unknown>) =>
    apiRequest(`/incidents/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
};

export const allocationsApi = {
  list: () => apiRequest('/allocations', { method: 'GET' }),
  create: (payload: {
    supplyId: string;
    quantity: number;
    allocatedTo: string;
    district: string;
    incidentId?: string;
    notes?: string;
  }) =>
    apiRequest('/allocations', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};

export const sheltersApi = {
  list: () => apiRequest('/shelters', { method: 'GET' }),
  create: (payload: Record<string, unknown>) =>
    apiRequest('/shelters', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  update: (id: string, payload: { currentOccupancy?: number; status?: string }) =>
    apiRequest(`/shelters/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
};

export const suppliesApi = {
  list: () => apiRequest('/supplies', { method: 'GET' }),
  create: (payload: Record<string, unknown>) =>
    apiRequest('/supplies', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};

export const requestsApi = {
  create: (payload: Record<string, unknown>) =>
    apiRequest('/requests', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  update: (id: string, payload: Record<string, unknown>) =>
    apiRequest(`/requests/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
};
