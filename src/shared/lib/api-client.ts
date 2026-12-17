import { STORAGE_KEYS } from "@/shared/constants/storage";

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

/** Konten paginasi pada `meta.pagination` (halaman berjalan berbasis server). */
export interface ApiPagination {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
}

/** Bentuk sukses semua endpoint API: { meta, data, success }. */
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

  // Backend menaruh `errors` di dalam `meta` (terverifikasi via response 422 asli);
  // bentuk top-level tetap dibaca untuk berjaga.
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

/** Seragamkan pesan galat menjadi satu string untuk ditampilkan di UI. */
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

/** Ambil pesan error pertama per field dari ApiError (jika tersedia). */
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

export function buildUrl(path: string): string {
  // Base di .env sudah diakhiri "/" (mis. .../api/), jadi dinormalkan dulu
  return `${BASE_URL.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`;
}

/**
 * Header standar untuk seluruh panggilan API.
 * Header `ngrok-skip-browser-warning` hanya disertakan bila BASE_URL mengarah ke
 * domain ngrok, agar request GET biasa ke server produksi tidak memicu CORS preflight
 * `OPTIONS` yang tidak perlu.
 */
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

/** Method yang selalu membawa body JSON. */
const BODY_METHODS: ReadonlySet<ApiMethod> = new Set([
  "POST",
  "PUT",
  "PATCH",
]);

async function apiRequest<T>(
  method: ApiMethod,
  path: string,
  body?: unknown,
  options: ApiRequestOptions = {},
): Promise<T> {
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

    // 401 pada request ber-token: sesi kedaluwarsa / dicabut; bersihkan
    // sesi lokal dan beri tahu lapisan aplikasi untuk kembali ke beranda.
    if (response.status === 401 && options.token) {
      handleSessionExpired();
    }

    throw new ApiError(message, response.status, fields);
  }

  return payload as T;
}

/**
 * Bearer token sesi berjalan, dibaca dari localStorage.
 * Mengembalikan null bila pengguna belum masuk.
 */
export function getAuthToken(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEYS.token);
  } catch {
    return null;
  }
}

/** Event yang di-dispatch ke lapisan aplikasi ketika sesi kedaluwarsa. */
export const SESSION_EXPIRED_EVENT = "dondu:session-expired";

/**
 * Event yang di-dispatch setelah sesi baru disimpan di login,
 * agar lapisan aplikasi (mis. watchdog sesi) dapat menata ulang timer-nya.
 */
export const SESSION_RESTORED_EVENT = "dondu:session-restored";

/**
 * Alasan pengalihan ke beranda karena sesi berakhir.
 *
 * Disimpan juga di modul (bukan hanya `location.state`) karena guard halaman
 * terproteksi ikut menavigasi ke beranda pada render yang sama dan bisa
 * menimpa state yang dibawa listener sesi. Banner beranda membaca nilai ini
 * lebih dulu sehingga pesannya selalu "sesi berakhir", berapa pun komponen
 * yang menang balapan.
 */
export const SESSION_EXPIRED_NOTICE =
  "Sesi kamu sudah berakhir. Silakan masuk kembali.";

/** Alasan sesi berakhir yang belum ditampilkan; null bila tidak ada. */
let pendingSessionNotice: string | null = null;

/** Membaca alasan sesi berakhir tanpa melupakannya. */
export function peekSessionNotice(): string | null {
  return pendingSessionNotice;
}

/** Melupakan alasan sesi berakhir (sudah ditampilkan / sesi baru tersimpan). */
export function clearSessionNotice(): void {
  pendingSessionNotice = null;
}

/**
 * Penanganan sesi kedaluwarsa: hapus token & user dari localStorage, lalu
 * dispatch {@link SESSION_EXPIRED_EVENT} agar listener aplikasi mengarahkan
 * pengguna ke halaman beranda. Aman dipanggil berulang (401 bersamaan):
 * sesi yang sudah dibersihkan tidak memicu event lagi.
 */
export function handleSessionExpired(): void {
  try {
    if (!localStorage.getItem(STORAGE_KEYS.token)) return;
    localStorage.removeItem(STORAGE_KEYS.token);
    localStorage.removeItem(STORAGE_KEYS.refreshToken);
    localStorage.removeItem(STORAGE_KEYS.user);
    localStorage.removeItem(STORAGE_KEYS.tokenExpiresAt);
  } catch {
    // Penyimpanan tidak tersedia; tetap teruskan event ke listener.
  }

  pendingSessionNotice = SESSION_EXPIRED_NOTICE;
  window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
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
