import type { ApiErrorBody, ApiSuccess } from '@workheart/shared';

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

export class ApiClientError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = 'ApiClientError';
  }
}

export type QueryParams = Record<string, string | number | boolean | undefined>;

export interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  query?: QueryParams;
}

function buildUrl(path: string, query?: QueryParams): string {
  const url = new URL(`${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`);

  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined) url.searchParams.set(key, String(value));
  }

  return url.toString();
}

/** Endpoints that must never trigger a refresh-and-retry loop. */
const NO_REFRESH_PATHS = ['/auth/login', '/auth/refresh', '/auth/mfa/verify', '/auth/logout'];

let refreshInFlight: Promise<boolean> | null = null;

/**
 * Tries to mint a fresh access token from the httpOnly refresh cookie.
 * Concurrent 401s share one refresh call so the rotating refresh token is not
 * spent twice.
 */
async function refreshAccessToken(): Promise<boolean> {
  if (refreshInFlight) return refreshInFlight;

  refreshInFlight = (async () => {
    try {
      const response = await fetch(buildUrl('/auth/refresh'), {
        method: 'POST',
        credentials: 'include',
        headers: { accept: 'application/json' },
        cache: 'no-store',
      });
      return response.ok;
    } catch {
      return false;
    } finally {
      refreshInFlight = null;
    }
  })();

  return refreshInFlight;
}

async function send<T>(path: string, options: RequestOptions): Promise<Response> {
  const { body, query, headers, ...rest } = options;

  const requestHeaders = new Headers(headers);
  requestHeaders.set('accept', 'application/json');
  if (body !== undefined && !requestHeaders.has('content-type')) {
    requestHeaders.set('content-type', 'application/json');
  }

  try {
    return await fetch(buildUrl(path, query), {
      ...rest,
      credentials: 'include',
      headers: requestHeaders,
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: rest.cache ?? 'no-store',
    });
  } catch {
    throw new ApiClientError(0, 'NETWORK_ERROR', 'Could not reach the WorkHeart API');
  }
}

/** Performs a request and returns the full `{ success, data, meta }` envelope. */
export async function apiFetchFull<T>(
  path: string,
  options: RequestOptions = {},
): Promise<ApiSuccess<T>> {
  let response = await send<T>(path, options);

  // An expired access token surfaces as a 401. Refresh once and replay the
  // request; if the refresh fails the original 401 is reported to the caller.
  if (response.status === 401 && !NO_REFRESH_PATHS.some((prefix) => path.startsWith(prefix))) {
    const refreshed = await refreshAccessToken();
    if (refreshed) response = await send<T>(path, options);
  }

  const payload = (await response.json().catch(() => null)) as ApiSuccess<T> | ApiErrorBody | null;

  if (!response.ok || payload === null || payload.success === false) {
    const error = payload !== null && payload.success === false ? payload.error : undefined;

    throw new ApiClientError(
      response.status,
      error?.code ?? 'UNKNOWN_ERROR',
      error?.message ?? `Request failed with status ${response.status}`,
      error?.details,
    );
  }

  return payload;
}

/** Performs a request and returns only the `data` payload. */
export async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { data } = await apiFetchFull<T>(path, options);
  return data;
}

/** Fetches a text/CSV attachment (bank files, schedules, error reports). */
export async function apiFetchText(path: string, options: RequestOptions = {}): Promise<string> {
  const response = await send<string>(path, options);
  if (!response.ok) {
    throw new ApiClientError(response.status, 'DOWNLOAD_FAILED', 'Could not download the file');
  }
  return response.text();
}
