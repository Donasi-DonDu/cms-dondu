import { STORAGE_KEYS } from "@/shared/constants/storage";

export interface StoredAuthUser {
  name: string;
  email?: string;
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
        name?: string;
        username?: string;
        email?: string;
      };

      const name =
        parsed?.name || parsed?.username || parsed?.email?.split("@")[0];

      if (name) return { name, email: parsed?.email };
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
