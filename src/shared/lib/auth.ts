import { STORAGE_KEYS } from "@/shared/constants/storage";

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
