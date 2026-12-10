import { STORAGE_KEYS } from "@/shared/constants/storage";
import { SESSION_RESTORED_EVENT } from "@/shared/lib/api-client";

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
 */
export function persistAuthSession(token: string, user: object): void {
  try {
    localStorage.setItem(STORAGE_KEYS.token, token);
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
    localStorage.setItem(
      STORAGE_KEYS.tokenExpiresAt,
      String(Date.now() + SESSION_TTL_MS),
    );
  } catch {
    // Penyimpanan tidak tersedia (mis. mode privat); login tetap dilanjutkan.
  }

  window.dispatchEvent(new Event(SESSION_RESTORED_EVENT));
}
