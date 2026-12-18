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

/**
 * Hasil eksekusi satu request tanpa logika retry: payload saat sukses,
 * atau ApiError yang sudah disiapkan saat status tidak ok.
 */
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

    // 401 pada request ber-token: token Sanctum habis. apiRequest yang akan
    // mencoba refresh token, dan bila sesi benar-benar berakhir ia memanggil
    // handleSessionExpired().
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

  // 401 pada request ber-token: token Sanctum habis. Coba tukar refresh
  // token (rotasi 1x pakai) lalu ulangi request sekali dengan token baru.
  // Endpoint refresh sendiri dikecualikan agar tidak terjadi loop.
  if (result.error && result.status === 401 && options.token && path !== "auth/refresh") {
    const outcome = await lockedAuthRefresh();

    if (outcome.ok) {
      result = await performRequest(method, path, body, { ...options, token: outcome.token });
    } else if (outcome.sessionExpired) {
      handleSessionExpired();
    }
    // sessionExpired=false: refresh gagal karena jaringan/5xx, sesi lokal
    // dipertahankan sehingga percobaan berikutnya masih bisa memulihkan.
  }

  if (result.error) {
    throw result.error;
  }

  return result.payload as T;
}

export interface ApiFetchOptions {
  /** Bearer token request; saat 401 ia dicoba di-refresh lalu request diulang. */
  token?: string | null;
}

/**
 * `fetch` mentah dengan perlakuan 401 yang sama seperti {@link apiRequest}:
 * bila respons 401 dan request membawa token, tukar refresh token (di bawah
 * lock) lalu ulangi request **sekali** dengan token baru. Mengembalikan
 * `Response` apa adanya tanpa parsing, sehingga cocok untuk unggahan
 * multipart dan respons non-JSON.
 *
 * Catatan: `init.body` harus masih bisa dikirim ulang (string, `FormData`,
 * objek biasa) — `ReadableStream` tidak bisa dipakai dua kali. Galat jaringan
 * diteruskan apa adanya agar pesan error pemanggil tidak berubah.
 */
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

  // Refresh gagal sementara (jaringan/5xx): sesi dipertahankan, respons 401
  // diteruskan apa adanya supaya pemanggil menampilkan pesannya sendiri.
  return response;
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

/** Refresh token sesi 14 hari, dibaca dari localStorage. */
export function getStoredRefreshToken(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEYS.refreshToken);
  } catch {
    return null;
  }
}

/**
 * Ubah `expires_at` / `refresh_expires_at` (ISO 8601) dari backend menjadi
 * epoch ms. Memakai `fallback` bila nilai kosong atau tidak terbaca, agar
 * timer watchdog tidak pernah terisi angka tidak valid.
 */
export function parseExpiryMs(
  value: string | null | undefined,
  fallback: number,
): number {
  if (!value) return fallback;
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? fallback : parsed;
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
 * Penanganan sesi kedaluwarsa: hapus semua kunci sesi (token, refresh token,
 * profil, dan batas kedaluwarsanya) dari localStorage, lalu dispatch
 * {@link SESSION_EXPIRED_EVENT} agar listener aplikasi mengarahkan pengguna
 * kembali ke halaman beranda dalam keadaan belum login. Aman dipanggil
 * berulang (401 bersamaan): sesi yang sudah dibersihkan tidak memicu event
 * lagi.
 */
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

/**
 * Hasil `lockedAuthRefresh`: token baru (sukses), sesi resmi berakhir
 * (refresh token habis/ditolak — bersihkan storage), atau kegagalan
 * sementara (jaringan/5xx — pertahankan sesi, coba lagi nanti).
 */
type RefreshOutcome =
  | { ok: true; token: string }
  | { ok: false; sessionExpired: boolean };

// Satu Promise bersama: beberapa request paralel yang kena 401 bersamaan
// ikut menunggu hasil yang sama, sehingga /api/auth/refresh dipanggil
// tepat 1 kali (refresh token sistem rotasi hanya boleh dipakai 1x).
let authRefreshInFlight: Promise<RefreshOutcome> | null = null;

export function lockedAuthRefresh(): Promise<RefreshOutcome> {
  authRefreshInFlight ??= performAuthRefresh().finally(() => {
    authRefreshInFlight = null;
  });

  return authRefreshInFlight;
}

async function performAuthRefresh(): Promise<RefreshOutcome> {
  // Dibaca SEBELUM lock: nilai ini menjadi pembanding untuk mendeteksi
  // rotasi yang dilakukan tab lain selama kita menunggu giliran.
  const sentRefreshToken = getStoredRefreshToken();

  // Tidak ada refresh token tersimpan: tidak ada yang bisa ditukar,
  // sesi dianggap berakhir.
  if (!sentRefreshToken) {
    return { ok: false, sessionExpired: true };
  }

  try {
    return await withCrossTabRefreshLock(() =>
      exchangeRefreshToken(sentRefreshToken),
    );
  } catch {
    // Galat tak terduga (mis. Web Locks bermasalah): anggap kegagalan
    // sementara agar sesi lokal dipertahankan dan percobaan berikutnya
    // masih bisa memulihkan.
    return { ok: false, sessionExpired: false };
  }
}

/**
 * Kunci lintas tab: hanya satu tab yang boleh menukar refresh token pada
 * satu waktu, karena rotasi 1x pakai membuat token lama hangus begitu
 * dipakai. Memakai Web Locks API bila didukung; tanpa dukungannya task
 * berjalan langsung dan pengaman antar tab tetap disediakan oleh cek ulang
 * storage di {@link exchangeRefreshToken}.
 */
function withCrossTabRefreshLock<T>(task: () => Promise<T>): Promise<T> {
  const locks: LockManager | undefined = (
    navigator as Navigator & { locks?: LockManager }
  ).locks;

  if (locks && typeof locks.request === "function") {
    return locks.request(REFRESH_LOCK_NAME, task) as Promise<T>;
  }

  return task();
}

/** Nama lock Web Locks untuk pertukaran refresh token. */
const REFRESH_LOCK_NAME = "dondu:auth-refresh";

/**
 * Bearer token yang masih berlaku di localStorage (dibaca bersama batas
 * `dondu_token_expires_at`). Mengembalikan null bila tidak ada atau sudah
 * lewat masa berlaku.
 */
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

/**
 * Menukar `sentRefreshToken` dengan pasangan token & refresh token baru.
 * Berjalan di bawah lock lintas tab, sehingga tab yang baru saja kena 401
 * bersamaan tidak saling memakan rotasi refresh token-nya.
 */
async function exchangeRefreshToken(
  sentRefreshToken: string,
): Promise<RefreshOutcome> {
  // Baca ulang di dalam lock: tab lain mungkin sudah menukar refresh token
  // sejak 401 kita terjadi, sehingga token yang kita bawa sudah hangus.
  const latestRefreshToken = getStoredRefreshToken();

  if (latestRefreshToken && latestRefreshToken !== sentRefreshToken) {
    // Tab lain sudah sukses rotasi: pakai pasangan token barunya, tanpa
    // memanggil /auth/refresh lagi.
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
    // 401: jendela 14 hari habis / refresh token sudah hangus (rotasi).
    // 403: sesi dicabut. Keduanya berarti sesi benar-benar berakhir —
    // kecuali storage sudah berisi pasangan token baru (tab lain atau
    // login baru di tab lain yang menang lebih dulu).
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
    // Penyimpanan tidak tersedia (mis. mode privat); token baru tetap
    // dipakai untuk request yang sedang diulang.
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
