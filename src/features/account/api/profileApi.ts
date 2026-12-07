import {
  ApiError,
  apiGet,
  apiPut,
  getAuthToken,
  type ApiResponse,
} from "@/shared/lib/api-client";
import { STORAGE_KEYS } from "@/shared/constants/storage";

export interface ProfileData {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  address: string | null;
  avatar: string | null;
  role: string;
  fundraiser_status: string;
  account_status: string;
  email_verified_at: string | null;
  created_at: string;
}

export interface UpdateProfilePayload {
  name?: string;
  phone?: string;
  address?: string;
}

function toProfile(raw: Record<string, unknown>): ProfileData {
  const text = (value: unknown): string | null =>
    typeof value === "string" && value.trim() ? value.trim() : null;

  return {
    id: Number(raw.id) || 0,
    name: text(raw.name) ?? "",
    email: text(raw.email) ?? "",
    phone: text(raw.phone),
    address: text(raw.address),
    avatar: text(raw.avatar),
    role: text(raw.role) ?? "user",
    fundraiser_status: text(raw.fundraiser_status) ?? "none",
    account_status: text(raw.account_status) ?? "active",
    email_verified_at: text(raw.email_verified_at),
    created_at: text(raw.created_at) ?? "",
  };
}

/**
 * Mengambil profil pengguna dari `GET /api/profile`.
 * Melempar ApiError (401/404/offline) agar pemanggil bisa pakai fallback lokal.
 */
export async function getProfile(): Promise<ProfileData> {
  const token = getAuthToken();
  if (!token) throw new ApiError("Belum masuk.", 401);

  const payload = await apiGet<ApiResponse<unknown>>("profile", { token });
  const data =
    payload?.data && typeof payload.data === "object"
      ? (payload.data as Record<string, unknown>)
      : null;
  if (!data) throw new ApiError("Profil tidak ditemukan.", 404);

  return toProfile(data);
}

/**
 * Memperbarui profil (`PUT /api/profile`, field opsional) lalu menyinkronkan
 * nama/telepon di localStorage agar navbar ikut terbaru.
 */
export async function updateProfile(
  body: UpdateProfilePayload,
): Promise<ProfileData> {
  const token = getAuthToken();
  if (!token) throw new ApiError("Belum masuk.", 401);

  const payload = await apiPut<ApiResponse<unknown>>("profile", body, { token });
  const data =
    payload?.data && typeof payload.data === "object"
      ? (payload.data as Record<string, unknown>)
      : null;
  if (!data) throw new ApiError("Profil tidak ditemukan.", 404);

  const profile = toProfile(data);

  try {
    const raw = localStorage.getItem(STORAGE_KEYS.user);
    const stored = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
    localStorage.setItem(
      STORAGE_KEYS.user,
      JSON.stringify({
        ...stored,
        name: profile.name,
        email: profile.email,
        phone: profile.phone ?? stored.phone,
        created_at: profile.created_at || stored.created_at,
      }),
    );
  } catch {
    // Penyimpanan lokal gagal tidak menggagalkan update profil.
  }

  return profile;
}
