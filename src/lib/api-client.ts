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

/** Bentuk sukses semua endpoint AUTH: { meta, data, success }. */
export interface ApiResponse<T> {
  meta: {
    code: number;
    status: string;
    message: string;
  };
  data: T;
  success: boolean;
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

export function buildUrl(path: string): string {
  // Base di .env sudah diakhiri "/" (mis. .../api/), jadi dinormalkan dulu
  return `${BASE_URL.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`;
}

export interface ApiRequestOptions {
  token?: string;
  headers?: Record<string, string>;
}

export async function apiGet<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const headers: Record<string, string> = {
    Accept: "application/json",
    // Mencegah halaman peringatan browser ngrok menggantikan respons JSON
    "ngrok-skip-browser-warning": "true",
    ...options.headers,
  };

  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  let response: Response;
  try {
    response = await fetch(buildUrl(path), {
      method: "GET",
      headers,
    });
  } catch {
    throw new ApiError(
      "Tidak bisa terhubung ke server. Periksa koneksi internetmu.",
      0,
    );
  }

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      response.status === 429
        ? "Terlalu banyak permintaan. Tunggu sebentar lalu coba lagi."
        : (payload && typeof payload.message === "string" && payload.message) ||
          `Permintaan gagal (${response.status}).`;
    const fields =
      payload && typeof payload.errors === "object" && payload.errors !== null
        ? (payload.errors as Record<string, string[]>)
        : {};
    throw new ApiError(message, response.status, fields);
  }

  return payload as T;
}

interface ApiPostOptions {
  token?: string;
}

export async function apiPost<T>(
  path: string,
  body: unknown,
  options: ApiPostOptions = {},
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
    // Mencegah halaman peringatan browser ngrok menggantikan respons JSON
    "ngrok-skip-browser-warning": "true",
  };

  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  let response: Response;
  try {
    response = await fetch(buildUrl(path), {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    });
  } catch {
    throw new ApiError(
      "Tidak bisa terhubung ke server. Periksa koneksi internetmu.",
      0,
    );
  }

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    // Format error umum Laravel: { message, errors: { field: ["pesan"] } }
    const message =
      response.status === 429
        ? "Terlalu banyak permintaan. Tunggu sebentar lalu coba lagi."
        : (payload && typeof payload.message === "string" && payload.message) ||
          `Permintaan gagal (${response.status}).`;
    const fields =
      payload && typeof payload.errors === "object" && payload.errors !== null
        ? (payload.errors as Record<string, string[]>)
        : {};
    throw new ApiError(message, response.status, fields);
  }

  return payload as T;
}
