import { STORAGE_KEYS } from "@/shared/constants/storage";
import type { RefreshResponse } from "@/features/auth/types";

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "/api/";

export class ApiError extends Error {
  readonly status: number;
  readonly fields: Record<string, string[]>;

  constructor(
    message: string,
    status: number,
    fields: Record<string, string[]> = {},
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fields = fields;
  }
}

export interface ApiPagination {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
}

export interface ApiResponse<T> {
  meta: {
    code: number;
    status: string;
    message: string;
    pagination?: ApiPagination;
  };
  data: T;
  success: boolean;
}

const GENERIC_AUTH_ERROR_PATTERN =
  /^(unauthorized|unauthenticated\.?|invalid credentials\.?|invalid login( credentials)?\.?|invalid email or password\.?|email or password (is )?(incorrect|invalid|wrong)\.?|wrong (email or )?password\.?|incorrect (email or )?password\.?|these credentials do not match our records\.?|auth\.failed)$/i;

const GENERIC_VALIDATION_ERROR_PATTERN =
  /^(the given data was invalid\.?|validation (failed|error)\.?|bad request\.?)$/i;

function extractPayloadMessage(payload: unknown): string | null {
  if (!payload || typeof payload !== "object") return null;

  const record = payload as Record<string, unknown>;

  if (typeof record.message === "string" && record.message.trim()) {
    return record.message.trim();
  }

  if (record.meta && typeof record.meta === "object") {
    const meta = record.meta as Record<string, unknown>;
    if (typeof meta.message === "string" && meta.message.trim()) {
      return meta.message.trim();
    }
  }

  if (typeof record.error === "string" && record.error.trim()) {
    return record.error.trim();
  }

  return null;
}

function extractPayloadFields(payload: unknown): Record<string, string[]> {
  if (!payload || typeof payload !== "object") return {};

  const record = payload as Record<string, unknown>;
  const meta =
    record.meta && typeof record.meta === "object"
      ? (record.meta as Record<string, unknown>)
      : null;

  const errors = meta?.errors ?? record.errors;

  if (!errors || typeof errors !== "object") return {};

  const normalized: Record<string, string[]> = {};
  for (const [key, value] of Object.entries(errors as Record<string, unknown>)) {
    if (Array.isArray(value)) {
      const messages = value.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
      if (messages.length > 0) {
        normalized[key] = messages;
      }
    } else if (typeof value === "string" && value.trim()) {
      normalized[key] = [value.trim()];
    }
  }

  return normalized;
}

function normalizeApiMessage(status: number, rawMessage: string | null): string {
  if (status === 429) {
    return "Terlalu banyak permintaan. Tunggu sebentar lalu coba lagi.";
  }

  if (rawMessage) {
    if (GENERIC_AUTH_ERROR_PATTERN.test(rawMessage)) {
      return "Email atau password yang kamu masukkan salah.";
    }

    if (GENERIC_VALIDATION_ERROR_PATTERN.test(rawMessage)) {
      return "Data yang dimasukkan tidak valid. Periksa kembali isianmu.";
    }

    return rawMessage;
  }

  switch (status) {
    case 400:
      return "Permintaan tidak valid. Periksa kembali data yang dimasukkan.";
    case 401:
      return "Email atau password yang kamu masukkan salah.";
    case 403:
      return "Akses ditolak. Kamu tidak memiliki izin untuk melakukan tindakan ini.";
    case 404:
      return "Data atau akun tidak ditemukan.";
    case 409:
      return "Data sudah terdaftar. Silakan periksa kembali.";
    case 422:
      return "Data yang dimasukkan tidak valid. Periksa kembali isianmu.";
    default:
      if (status >= 500) {
        return "Terjadi gangguan pada server. Silakan coba beberapa saat lagi.";
      }
      return "Terjadi kesalahan saat memproses permintaan. Silakan coba lagi.";
  }
}

export function formatError(error: unknown): string {
  if (error instanceof ApiError) {
    const fieldMessages = Object.values(error.fields).flat();

    if (fieldMessages.length > 0) {
      return fieldMessages.join(" ");
    }

    return error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Terjadi kesalahan. Coba lagi.";
}

export function getApiFieldErrors(error: unknown): Record<string, string> {
  if (!(error instanceof ApiError)) return {};

  const result: Record<string, string> = {};
  for (const [field, messages] of Object.entries(error.fields)) {
    if (messages[0]) {
      result[field] = messages[0];
    }
  }
  return result;
}

/**
 * Ambil informasi paginasi dari respons API.
 * Nilai resmi ada di `meta.pagination`; `data.pagination` hanya dipakai
 * sebagai fallback untuk endpoint yang masih memakai bentuk lama.
 */
export function extractApiPagination(payload: unknown): ApiPagination | null {
  if (!payload || typeof payload !== "object") return null;

  const record = payload as Record<string, unknown>;

  const meta = record.meta as Record<string, unknown> | undefined;
  const fromMeta = meta?.pagination;
  if (fromMeta && typeof fromMeta === "object") {
    return fromMeta as unknown as ApiPagination;
  }

  const data = record.data as Record<string, unknown> | undefined;
  if (data && typeof data === "object") {
    const dataMeta = data.meta as Record<string, unknown> | undefined;
    const fromDataMeta = dataMeta?.pagination;
    if (fromDataMeta && typeof fromDataMeta === "object") {
      return fromDataMeta as unknown as ApiPagination;
    }

    const fromData = data.pagination;
    if (fromData && typeof fromData === "object") {
      return fromData as unknown as ApiPagination;
    }
  }

  return null;
}

export function buildUrl(path: string): string {
  // Base di .env sudah diakhiri "/" (mis. .../api/), jadi dinormalkan dulu
  return `${BASE_URL.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`;
}

export function getDefaultApiHeaders(
  extra: Record<string, string> = {},
): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: "application/json",
  };

  if (/ngrok/i.test(BASE_URL)) {
    headers["ngrok-skip-browser-warning"] = "true";
  }

  return {
    ...headers,
    ...extra,
  };
}

export interface ApiRequestOptions {
  token?: string;
  headers?: Record<string, string>;
}

export type ApiMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

const BODY_METHODS: ReadonlySet<ApiMethod> = new Set([
  "POST",
  "PUT",
  "PATCH",
]);

interface PerformResult {
  status: number;
  payload: unknown;
  error: ApiError | null;
}

async function performRequest(
  method: ApiMethod,
  path: string,
  body: unknown,
  options: ApiRequestOptions,
): Promise<PerformResult> {
  const headers = getDefaultApiHeaders(options.headers);

  const hasBody = BODY_METHODS.has(method) && body !== undefined;

  if (hasBody) {
    headers["Content-Type"] = "application/json";
  }

  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  let response: Response;
  try {
    response = await fetch(buildUrl(path), {
      method,
      headers,
      body: hasBody ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(
      "Tidak bisa terhubung ke server. Periksa koneksi internetmu.",
      0,
    );
  }

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const fields = extractPayloadFields(payload);
    const rawMessage = extractPayloadMessage(payload);
    const message = normalizeApiMessage(response.status, rawMessage);

    return { status: response.status, payload: null, error: new ApiError(message, response.status, fields) };
  }

  return { status: response.status, payload, error: null };
}

async function apiRequest<T>(
  method: ApiMethod,
  path: string,
  body?: unknown,
  options: ApiRequestOptions = {},
): Promise<T> {
  let result = await performRequest(method, path, body, options);

  if (result.error && result.status === 401 && options.token && path !== "auth/refresh") {
    const outcome = await lockedAuthRefresh();

    if (outcome.ok) {
      result = await performRequest(method, path, body, { ...options, token: outcome.token });
    } else if (outcome.sessionExpired) {
      handleSessionExpired();
    }
  }

  if (result.error) {
    throw result.error;
  }

  return result.payload as T;
}

export interface ApiFetchOptions {
  token?: string | null;
}

export async function apiFetch(
  path: string,
  init: RequestInit = {},
  options: ApiFetchOptions = {},
): Promise<Response> {
  const send = (token: string | null): Promise<Response> => {
    const headers: Record<string, string> = { ...getDefaultApiHeaders() };

    new Headers(init.headers ?? undefined).forEach((value, key) => {
      headers[key] = value;
    });

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    return fetch(buildUrl(path), { ...init, headers });
  };

  const token = options.token ?? null;
  const response = await send(token);

  if (response.status !== 401 || !token) {
    return response;
  }

  const outcome = await lockedAuthRefresh();

  if (outcome.ok) {
    return send(outcome.token);
  }

  if (outcome.sessionExpired) {
    handleSessionExpired();
  }

  return response;
}

export function getAuthToken(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEYS.token);
  } catch {
    return null;
  }
}

export function getStoredRefreshToken(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEYS.refreshToken);
  } catch {
    return null;
  }
}

export function parseExpiryMs(
  value: string | null | undefined,
  fallback: number,
): number {
  if (!value) return fallback;
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? fallback : parsed;
}

export const SESSION_EXPIRED_EVENT = "dondu:session-expired";

export const SESSION_RESTORED_EVENT = "dondu:session-restored";

export const SESSION_EXPIRED_NOTICE =
  "Sesi kamu sudah berakhir. Silakan masuk kembali.";

let pendingSessionNotice: string | null = null;

export function peekSessionNotice(): string | null {
  return pendingSessionNotice;
}

export function clearSessionNotice(): void {
  pendingSessionNotice = null;
}

export function handleSessionExpired(): void {
  try {
    if (!localStorage.getItem(STORAGE_KEYS.token)) return;
    localStorage.removeItem(STORAGE_KEYS.token);
    localStorage.removeItem(STORAGE_KEYS.refreshToken);
    localStorage.removeItem(STORAGE_KEYS.user);
    localStorage.removeItem(STORAGE_KEYS.tokenExpiresAt);
    localStorage.removeItem(STORAGE_KEYS.refreshExpiresAt);
  } catch {
    // Penyimpanan tidak tersedia; tetap teruskan event ke listener.
  }

  pendingSessionNotice = SESSION_EXPIRED_NOTICE;
  window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
}

type RefreshOutcome =
  | { ok: true; token: string }
  | { ok: false; sessionExpired: boolean };

let authRefreshInFlight: Promise<RefreshOutcome> | null = null;

export function lockedAuthRefresh(): Promise<RefreshOutcome> {
  authRefreshInFlight ??= performAuthRefresh().finally(() => {
    authRefreshInFlight = null;
  });

  return authRefreshInFlight;
}

async function performAuthRefresh(): Promise<RefreshOutcome> {
  const sentRefreshToken = getStoredRefreshToken();

  if (!sentRefreshToken) {
    return { ok: false, sessionExpired: true };
  }

  try {
    return await withCrossTabRefreshLock(() =>
      exchangeRefreshToken(sentRefreshToken),
    );
  } catch {
    return { ok: false, sessionExpired: false };
  }
}

function withCrossTabRefreshLock<T>(task: () => Promise<T>): Promise<T> {
  const locks: LockManager | undefined = (
    navigator as Navigator & { locks?: LockManager }
  ).locks;

  if (locks && typeof locks.request === "function") {
    return locks.request(REFRESH_LOCK_NAME, task) as Promise<T>;
  }

  return task();
}

const REFRESH_LOCK_NAME = "dondu:auth-refresh";

function readFreshAccessToken(): string | null {
  try {
    const token = localStorage.getItem(STORAGE_KEYS.token);
    const rawExpiresAt = localStorage.getItem(STORAGE_KEYS.tokenExpiresAt);
    if (!token || !rawExpiresAt) return null;

    const expiresAt = Number(rawExpiresAt);
    if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) return null;

    return token;
  } catch {
    return null;
  }
}

async function exchangeRefreshToken(
  sentRefreshToken: string,
): Promise<RefreshOutcome> {
  const latestRefreshToken = getStoredRefreshToken();

  if (latestRefreshToken && latestRefreshToken !== sentRefreshToken) {
    const latestToken = readFreshAccessToken();
    if (latestToken) {
      return { ok: true, token: latestToken };
    }
  }

  const refreshToken = latestRefreshToken ?? sentRefreshToken;

  let response: Response;
  try {
    response = await fetch(buildUrl("auth/refresh"), {
      method: "POST",
      headers: getDefaultApiHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ refresh_token: refreshToken }),
    });
  } catch {
    return { ok: false, sessionExpired: false };
  }

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      const newerRefreshToken = getStoredRefreshToken();
      if (newerRefreshToken && newerRefreshToken !== refreshToken) {
        const latestToken = readFreshAccessToken();
        if (latestToken) {
          return { ok: true, token: latestToken };
        }
      }

      return { ok: false, sessionExpired: true };
    }

    return { ok: false, sessionExpired: false };
  }

  const payload = (await response.json().catch(() => null)) as RefreshResponse | null;
  const data = payload?.data;

  if (!data?.token || !data.refresh_token) {
    return { ok: false, sessionExpired: false };
  }

  try {
    const tokenFallback = Date.now() + 60 * 60 * 1000;
    const refreshFallback = Date.now() + 14 * 24 * 60 * 60 * 1000;
    localStorage.setItem(STORAGE_KEYS.token, data.token);
    localStorage.setItem(STORAGE_KEYS.refreshToken, data.refresh_token);
    localStorage.setItem(
      STORAGE_KEYS.tokenExpiresAt,
      String(parseExpiryMs(data.expires_at, tokenFallback)),
    );
    localStorage.setItem(
      STORAGE_KEYS.refreshExpiresAt,
      String(parseExpiryMs(data.refresh_expires_at, refreshFallback)),
    );
  } catch {
  }

  // Sesi baru tersimpan: watchdog & tab lain menata ulang timer-nya.
  window.dispatchEvent(new Event(SESSION_RESTORED_EVENT));

  return { ok: true, token: data.token };
}

export function apiGet<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  return apiRequest<T>("GET", path, undefined, options);
}

export function apiPost<T>(
  path: string,
  body: unknown,
  options: ApiRequestOptions = {},
): Promise<T> {
  return apiRequest<T>("POST", path, body, options);
}

export function apiPut<T>(
  path: string,
  body: unknown,
  options: ApiRequestOptions = {},
): Promise<T> {
  return apiRequest<T>("PUT", path, body, options);
}

export function apiPatch<T>(
  path: string,
  body: unknown,
  options: ApiRequestOptions = {},
): Promise<T> {
  return apiRequest<T>("PATCH", path, body, options);
}

export function apiDelete<T>(
  path: string,
  options: ApiRequestOptions & { body?: unknown } = {},
): Promise<T> {
  const { body, ...requestOptions } = options;
  return apiRequest<T>("DELETE", path, body, requestOptions);
}

async function performFormRequest(
  method: Extract<ApiMethod, "POST" | "PUT" | "PATCH">,
  path: string,
  body: FormData,
  options: ApiRequestOptions,
): Promise<PerformResult> {
  const headers = getDefaultApiHeaders(options.headers);

  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  let response: Response;
  try {
    response = await fetch(buildUrl(path), {
      method,
      headers,
      body,
    });
  } catch {
    throw new ApiError(
      "Tidak bisa terhubung ke server. Periksa koneksi internetmu.",
      0,
    );
  }

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const fields = extractPayloadFields(payload);
    const rawMessage = extractPayloadMessage(payload);
    const message = normalizeApiMessage(response.status, rawMessage);
    return { status: response.status, payload: null, error: new ApiError(message, response.status, fields) };
  }

  return { status: response.status, payload, error: null };
}

async function submitFormRequest<T>(
  method: Extract<ApiMethod, "POST" | "PUT" | "PATCH">,
  path: string,
  body: FormData,
  options: ApiRequestOptions,
): Promise<T> {
  let result = await performFormRequest(method, path, body, options);

  if (result.error && result.status === 401 && options.token) {
    const outcome = await lockedAuthRefresh();

    if (outcome.ok) {
      result = await performFormRequest(method, path, body, { ...options, token: outcome.token });
    } else if (outcome.sessionExpired) {
      handleSessionExpired();
    }
  }

  if (result.error) {
    throw result.error;
  }

  return result.payload as T;
}

export function apiPutForm<T>(
  path: string,
  body: FormData,
  options: ApiRequestOptions = {},
): Promise<T> {
  return submitFormRequest<T>("PUT", path, body, options);
}

export function apiPostForm<T>(
  path: string,
  body: FormData,
  options: ApiRequestOptions = {},
): Promise<T> {
  return submitFormRequest<T>("POST", path, body, options);
}
