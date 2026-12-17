import { STORAGE_KEYS } from "@/shared/constants/storage";
import {
  clearSessionNotice,
  SESSION_RESTORED_EVENT,
} from "@/shared/lib/api-client";

/** Masa berlaku token Sanctum di backend (1 jam). */
export const SESSION_TTL_MS = 60 * 60 * 1000;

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
 * Menyimpan sesi hasil login: token, profil pengguna, dan batas kedaluwarsa
 * token (`SESSION_TTL_MS` dari sekarang) agar watchdog sesi bisa menata
 * ulang timer-nya. Juga menginformasikan lapisan aplikasi lewat
 * {@link SESSION_RESTORED_EVENT}.
 *
 * Refresh token ikut disimpan agar `POST /logout` bisa mencabutnya bersama
 * access token. Jika tidak dikirimkan (mis. sisi BE tidak menyertakannya),
 * kunci lama dibersihkan agar tidak menyimpan token yang sudah tidak sah.
 */
export function persistAuthSession(
  token: string,
  user: object,
  refreshToken?: string | null,
): void {
  try {
    localStorage.setItem(STORAGE_KEYS.token, token);
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
    localStorage.setItem(
      STORAGE_KEYS.tokenExpiresAt,
      String(Date.now() + SESSION_TTL_MS),
    );
    if (refreshToken) {
      localStorage.setItem(STORAGE_KEYS.refreshToken, refreshToken);
    } else {
      localStorage.removeItem(STORAGE_KEYS.refreshToken);
    }
  } catch {
    // Penyimpanan tidak tersedia (mis. mode privat); login tetap dilanjutkan.
  }

  // Sesi baru tersimpan: alasan "sesi berakhir" tidak berlaku lagi.
  clearSessionNotice();

  window.dispatchEvent(new Event(SESSION_RESTORED_EVENT));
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
  try {
    localStorage.removeItem(STORAGE_KEYS.token);
    localStorage.removeItem(STORAGE_KEYS.refreshToken);
    localStorage.removeItem(STORAGE_KEYS.user);
    localStorage.removeItem(STORAGE_KEYS.tokenExpiresAt);
  } catch {
    // Penyimpanan tidak tersedia.
  }
}
