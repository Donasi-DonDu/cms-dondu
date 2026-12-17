import type { GoogleExchangeRegistrationData } from "@/features/auth/types";

const GOOGLE_REGISTRATION_STORAGE_KEY = "dondu_google_pending_registration";

export type PendingGoogleRegistration = Pick<
  GoogleExchangeRegistrationData,
  "registration_token" | "email" | "name"
>;

/** Menyimpan data sementara registrasi Google ke sessionStorage agar aman saat reload. */
export function savePendingGoogleRegistration(
  data: PendingGoogleRegistration,
): void {
  try {
    window.sessionStorage.setItem(
      GOOGLE_REGISTRATION_STORAGE_KEY,
      JSON.stringify(data),
    );
  } catch {
    // Abaikan jika browser memblokir sessionStorage; router state masih tersedia.
  }
}

/** Membaca data sementara registrasi Google dari sessionStorage. */
export function readPendingGoogleRegistration(): PendingGoogleRegistration | null {
  try {
    const raw = window.sessionStorage.getItem(GOOGLE_REGISTRATION_STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<PendingGoogleRegistration>;
    if (
      typeof parsed.registration_token === "string" &&
      parsed.registration_token.trim() !== "" &&
      typeof parsed.email === "string"
    ) {
      return {
        registration_token: parsed.registration_token,
        email: parsed.email,
        name: typeof parsed.name === "string" ? parsed.name : "",
      };
    }

    return null;
  } catch {
    return null;
  }
}

/** Menghapus data sementara registrasi Google setelah proses selesai atau dibatalkan. */
export function clearPendingGoogleRegistration(): void {
  try {
    window.sessionStorage.removeItem(GOOGLE_REGISTRATION_STORAGE_KEY);
  } catch {
    // Abaikan error pembersihan storage.
  }
}
