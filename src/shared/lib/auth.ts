import { STORAGE_KEYS } from "@/shared/constants/storage";
import {
  clearSessionNotice,
  parseExpiryMs,
  SESSION_RESTORED_EVENT,
} from "@/shared/lib/api-client";

export const SESSION_TTL_MS = 60 * 60 * 1000;

export const REFRESH_SESSION_TTL_MS = 14 * 24 * 60 * 60 * 1000;

export const AUTH_CHANGED_EVENT = "dondu:auth-changed";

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
  avatar?: string | null;
  role?: string;
  is_fundraiser?: boolean;
  created_at?: string;
}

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
        avatar?: string | null;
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
          avatar:
            typeof parsed?.avatar === "string" && parsed.avatar.trim()
              ? parsed.avatar
              : null,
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
  window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
}

export function updateStoredAuthUser(patch: Partial<StoredAuthUser>): void {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.user);
    const stored = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
    const definedPatch = Object.fromEntries(
      Object.entries(patch).filter(([, value]) => value !== undefined),
    );
    localStorage.setItem(
      STORAGE_KEYS.user,
      JSON.stringify({ ...stored, ...definedPatch }),
    );
  } catch {
    // Penyimpanan lokal gagal tidak menggagalkan pembaruan sesi.
  }

  window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
}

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

  window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
}

export function getStoredRefreshToken(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEYS.refreshToken);
  } catch {
    return null;
  }
}

export function clearStoredSession(): void {
  clearAuthSession();
}
