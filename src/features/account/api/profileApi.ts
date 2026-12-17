import {
  ApiError,
  apiDelete,
  apiGet,
  apiPut,
  getAuthToken,
  type ApiResponse,
} from "@/shared/lib/api-client";
import { STORAGE_KEYS } from "@/shared/constants/storage";

export interface VerifiedIdentity {
  full_name: string;
  nik_masked: string;
  birth_place: string | null;
  birth_date: string | null;
  registration_number: string | null;
}

export interface BankAccountInfo {
  bank_name: string;
  bank_account_holder: string;
  account_number_masked: string;
}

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
  is_google_account: boolean;
  verified_identity: VerifiedIdentity | null;
  bank_account: BankAccountInfo | null;
}

export interface UpdateProfilePayload {
  name?: string;
  phone?: string;
  address?: string;
}

export interface UpdateBankAccountPayload {
  bank_name: string;
  bank_account_number: string;
  bank_account_holder: string;
}

export type DeleteAccountPayload =
  | { password: string }
  | { confirmation: "HAPUS" };

function textOrNull(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function toVerifiedIdentity(raw: unknown): VerifiedIdentity | null {
  if (!raw || typeof raw !== "object") return null;
  const item = raw as Record<string, unknown>;
  const fullName = textOrNull(item.full_name);
  const nikMasked = textOrNull(item.nik_masked);
  if (!fullName && !nikMasked) return null;

  return {
    full_name: fullName ?? "-",
    nik_masked: nikMasked ?? "-",
    birth_place: textOrNull(item.birth_place),
    birth_date: textOrNull(item.birth_date),
    registration_number: textOrNull(item.registration_number),
  };
}

function toBankAccount(raw: unknown): BankAccountInfo | null {
  if (!raw || typeof raw !== "object") return null;
  const item = raw as Record<string, unknown>;
  const bankName = textOrNull(item.bank_name);
  const holder = textOrNull(item.bank_account_holder);
  const accountMasked = textOrNull(item.account_number_masked);
  if (!bankName && !holder && !accountMasked) return null;

  return {
    bank_name: bankName ?? "-",
    bank_account_holder: holder ?? "-",
    account_number_masked: accountMasked ?? "-",
  };
}

function toProfile(raw: Record<string, unknown>): ProfileData {
  return {
    id: Number(raw.id) || 0,
    name: textOrNull(raw.name) ?? "",
    email: textOrNull(raw.email) ?? "",
    phone: textOrNull(raw.phone),
    address: textOrNull(raw.address),
    avatar: textOrNull(raw.avatar),
    role: textOrNull(raw.role) ?? "user",
    fundraiser_status: textOrNull(raw.fundraiser_status) ?? "none",
    account_status: textOrNull(raw.account_status) ?? "active",
    email_verified_at: textOrNull(raw.email_verified_at),
    created_at: textOrNull(raw.created_at) ?? "",
    is_google_account: Boolean(raw.is_google_account),
    verified_identity: toVerifiedIdentity(raw.verified_identity),
    bank_account: toBankAccount(raw.bank_account),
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

/**
 * Mengubah rekening bank utama fundraiser terverifikasi (`PUT /api/profile/bank-account`).
 */
export async function updateProfileBankAccount(
  body: UpdateBankAccountPayload,
): Promise<BankAccountInfo> {
  const token = getAuthToken();
  if (!token) throw new ApiError("Belum masuk.", 401);

  const payload = await apiPut<ApiResponse<{ bank_account?: unknown }>>(
    "profile/bank-account",
    body,
    { token },
  );

  const bankAccount = toBankAccount(payload?.data?.bank_account);
  if (!bankAccount) {
    throw new ApiError("Data rekening bank gagal diperbarui.", 500);
  }

  return bankAccount;
}

/**
 * Menghapus akun pengguna secara permanen (`DELETE /api/profile`).
 */
export async function deleteProfile(body: DeleteAccountPayload): Promise<void> {
  const token = getAuthToken();
  if (!token) throw new ApiError("Belum masuk.", 401);

  await apiDelete<ApiResponse<null>>("profile", { token, body });
}
