import { API_BASE_URL } from '@/lib/api';
import type { PaginationMeta } from '@/types/api';

const CSRF_COOKIE_NAME = 'portfolio_csrf_token';
const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export interface ApiFieldError {
  field: string;
  message: string;
}

export class AdminApiError extends Error {
  public readonly status: number;
  public readonly errors?: ApiFieldError[];

  constructor(status: number, message: string, errors?: ApiFieldError[]) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

let cachedCsrfToken: string | null = null;
let refreshPromise: Promise<boolean> | null = null;

export function resetCsrfCache(): void {
  cachedCsrfToken = null;
}

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = document.cookie.match(new RegExp(`(?:^|; )${escaped}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

async function ensureCsrfToken(): Promise<string> {
  const fromCookie = readCookie(CSRF_COOKIE_NAME);
  if (fromCookie) {
    cachedCsrfToken = fromCookie;
    return fromCookie;
  }
  if (cachedCsrfToken) return cachedCsrfToken;

  const res = await fetch(`${API_BASE_URL}/auth/csrf-token`, {
    method: 'GET',
    credentials: 'include',
  });
  if (res.ok) {
    const json = (await res.json()) as { data?: { csrfToken?: string } };
    if (json.data?.csrfToken) {
      cachedCsrfToken = json.data.csrfToken;
      return cachedCsrfToken;
    }
  }
  return '';
}

async function refreshSession(): Promise<boolean> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
      });
      if (!res.ok) return false;
      resetCsrfCache();
      await ensureCsrfToken();
      return true;
    } catch {
      return false;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

interface RequestOptions {
  method?: string;
  body?: unknown;
  isFormData?: boolean;
  skipAuthRedirect?: boolean;
}

async function executeRequest<T>(
  endpoint: string,
  options: RequestOptions,
  isRetry = false
): Promise<{ data: T; meta?: PaginationMeta; message: string }> {
  const method = (options.method || 'GET').toUpperCase();
  const headers: Record<string, string> = {};

  if (!options.isFormData && options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (MUTATING_METHODS.has(method) && endpoint !== '/auth/login' && endpoint !== '/auth/refresh') {
    const csrf = await ensureCsrfToken();
    if (csrf) {
      headers['X-CSRF-Token'] = csrf;
    }
  }

  const res = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    credentials: 'include',
    headers,
    body: options.isFormData
      ? (options.body as FormData)
      : options.body !== undefined
        ? JSON.stringify(options.body)
        : undefined,
  });

  if (
    res.status === 401 &&
    !isRetry &&
    endpoint !== '/auth/login' &&
    endpoint !== '/auth/refresh'
  ) {
    const refreshed = await refreshSession();
    if (refreshed) {
      return executeRequest<T>(endpoint, options, true);
    }

    if (
      !options.skipAuthRedirect &&
      typeof window !== 'undefined' &&
      !window.location.pathname.startsWith('/admin/login')
    ) {
      window.location.href = `/admin/login?next=${encodeURIComponent(window.location.pathname)}`;
    }
  }

  let json: {
    success?: boolean;
    message?: string;
    data?: T;
    meta?: PaginationMeta;
    errors?: ApiFieldError[];
  } = {};

  try {
    json = (await res.json()) as typeof json;
  } catch {
    // Biarkan fallback message bekerja bila response bukan JSON
  }

  if (!res.ok || json.success === false) {
    throw new AdminApiError(
      res.status,
      json.message || `Request gagal dengan status ${res.status}`,
      json.errors
    );
  }

  return {
    data: json.data as T,
    meta: json.meta,
    message: json.message || 'Berhasil',
  };
}

export async function adminGet<T>(endpoint: string, skipAuthRedirect = false): Promise<T> {
  const result = await executeRequest<T>(endpoint, { method: 'GET', skipAuthRedirect });
  return result.data;
}

export async function adminGetPaginated<T>(
  endpoint: string
): Promise<{ data: T[]; meta: PaginationMeta }> {
  const result = await executeRequest<T[]>(endpoint, { method: 'GET' });
  return {
    data: Array.isArray(result.data) ? result.data : [],
    meta: result.meta ?? { page: 1, limit: 20, total: 0, totalPages: 1 },
  };
}

export async function adminPost<T>(endpoint: string, body?: unknown): Promise<T> {
  const result = await executeRequest<T>(endpoint, { method: 'POST', body });
  return result.data;
}

export async function adminPut<T>(endpoint: string, body?: unknown): Promise<T> {
  const result = await executeRequest<T>(endpoint, { method: 'PUT', body });
  return result.data;
}

export async function adminPatch<T>(endpoint: string, body?: unknown): Promise<T> {
  const result = await executeRequest<T>(endpoint, { method: 'PATCH', body });
  return result.data;
}

export async function adminDelete<T = null>(endpoint: string): Promise<T> {
  const result = await executeRequest<T>(endpoint, { method: 'DELETE' });
  return result.data;
}

export async function adminUpload<T>(endpoint: string, formData: FormData): Promise<T> {
  const result = await executeRequest<T>(endpoint, {
    method: 'POST',
    body: formData,
    isFormData: true,
  });
  return result.data;
}
