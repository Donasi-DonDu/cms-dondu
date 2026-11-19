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

function buildUrl(path: string): string {
  // Base di .env sudah diakhiri "/" (mis. .../api/), jadi dinormalkan dulu
  return `${BASE_URL.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`;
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
      (payload && typeof payload.message === "string" && payload.message) ||
      `Permintaan gagal (${response.status}).`;
    const fields =
      payload && typeof payload.errors === "object" && payload.errors !== null
        ? (payload.errors as Record<string, string[]>)
        : {};
    throw new ApiError(message, response.status, fields);
  }

  return payload as T;
}
