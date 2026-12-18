import { STORAGE_KEYS } from "@/shared/constants/storage";
import {
  clearSessionNotice,
  parseExpiryMs,
  SESSION_RESTORED_EVENT,
} from "@/shared/lib/api-client";

/** Masa berlaku token Sanctum di backend (1 jam). */
export const SESSION_TTL_MS = 60 * 60 * 1000;

/** Masa berlaku refresh token di backend (14 hari). */
export const REFRESH_SESSION_TTL_MS = 14 * 24 * 60 * 60 * 1000;

/**
 * Nilai `expires_at` / `refresh_expires_at` yang dibalikkan backend
 * (ISO 8601). Keduanya opsional agar pemanggil lama tetap berfungsi.
 */
export interface AuthTokenMeta {
  expires_at?: string;
  refresh_token?: string;
  refresh_expires_at?: string;
}

export interface StoredAuthUser {
  id?: number;
  name: string;
  email?: string;
  phone?: string;
  role?: string;
  is_fundraiser?: boolean;
  created_at?: string;
}

/**
 * Membaca sesi pengguna yang tersimpan di localStorage.
 * Mengembalikan null apabila pengguna belum masuk.
 */
export function getStoredAuthUser(): StoredAuthUser | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.user);

    if (raw) {
      const parsed = JSON.parse(raw) as {
        id?: number;
        name?: string;
        username?: string;
        email?: string;
        phone?: string;
        role?: string;
        is_fundraiser?: boolean;
        created_at?: string;
      };

      const name =
        parsed?.name || parsed?.username || parsed?.email?.split("@")[0];

      if (name) {
        return {
          id: typeof parsed?.id === "number" ? parsed.id : undefined,
          name,
          email: parsed?.email,
          phone: parsed?.phone,
          role: parsed?.role,
          is_fundraiser: parsed?.is_fundraiser,
          created_at: parsed?.created_at,
        };
      }
    }
  } catch {
    // Abaikan JSON korup dan periksa keberadaan token.
  }

  if (localStorage.getItem(STORAGE_KEYS.token)) {
    return { name: "Pengguna" };
  }

  return null;
}

export function isUserAuthenticated(): boolean {
  return getStoredAuthUser() !== null;
}

/**
 * Menyimpan sesi hasil login: token, profil pengguna, refresh token, dan
 * batas kedaluwarsanya (`expires_at` / `refresh_expires_at` dari backend,
 * fallback ke `SESSION_TTL_MS` / `REFRESH_SESSION_TTL_MS` bila tidak ada)
 * agar watchdog sesi bisa menata ulang timer-nya. Juga menginformasikan
 * lapisan aplikasi lewat {@link SESSION_RESTORED_EVENT}.
 *
 * Parameter ketiga menerima dua bentuk: objek {@link AuthTokenMeta} (alur
 * login biasa) atau cukup string refresh token (alur Google OAuth). Bila
 * refresh token tidak dikirimkan, kunci lamanya dibersihkan agar tidak
 * menyimpan token yang sudah tidak sah.
 */
export function persistAuthSession(
  token: string,
  user: object,
  meta?: AuthTokenMeta | string | null,
): void {
  const resolved: AuthTokenMeta =
    typeof meta === "string" ? { refresh_token: meta } : (meta ?? {});
  try {
    const now = Date.now();
    localStorage.setItem(STORAGE_KEYS.token, token);
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
    localStorage.setItem(
      STORAGE_KEYS.tokenExpiresAt,
      String(parseExpiryMs(resolved.expires_at, now + SESSION_TTL_MS)),
    );

    if (resolved.refresh_token) {
      localStorage.setItem(STORAGE_KEYS.refreshToken, resolved.refresh_token);
      localStorage.setItem(
        STORAGE_KEYS.refreshExpiresAt,
        String(
          parseExpiryMs(
            resolved.refresh_expires_at,
            now + REFRESH_SESSION_TTL_MS,
          ),
        ),
      );
    } else {
      localStorage.removeItem(STORAGE_KEYS.refreshToken);
      localStorage.removeItem(STORAGE_KEYS.refreshExpiresAt);
    }
  } catch {
    // Penyimpanan tidak tersedia (mis. mode privat); login tetap dilanjutkan.
  }

  // Sesi baru tersimpan: alasan "sesi berakhir" tidak berlaku lagi.
  clearSessionNotice();

  window.dispatchEvent(new Event(SESSION_RESTORED_EVENT));
}

/**
 * Bersihkan seluruh kunci sesi (token, refresh token, user, dan batas
 * kedaluwarsanya) setelah logout. Tidak dispatch event: alur logout
 * sendiri yang mengatur navigasi.
 */
export function clearAuthSession(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.token);
    localStorage.removeItem(STORAGE_KEYS.user);
    localStorage.removeItem(STORAGE_KEYS.tokenExpiresAt);
    localStorage.removeItem(STORAGE_KEYS.refreshToken);
    localStorage.removeItem(STORAGE_KEYS.refreshExpiresAt);
  } catch {
    // Penyimpanan tidak tersedia; abaikan.
  }
}

/** Membaca refresh token pasangan sesi yang sedang aktif. */
export function getStoredRefreshToken(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEYS.refreshToken);
  } catch {
    return null;
  }
}

/** Menghapus seluruh kunci sesi lokal: token, refresh token, profil, kedaluwarsa. */
export function clearStoredSession(): void {
  clearAuthSession();
}
