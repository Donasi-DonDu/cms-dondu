import { useEffect } from "react";

import { STORAGE_KEYS } from "@/shared/constants/storage";
import {
  apiGet,
  getAuthToken,
  handleSessionExpired,
  SESSION_EXPIRED_EVENT,
  SESSION_RESTORED_EVENT,
} from "@/shared/lib/api-client";

/** Interval heartbeat default (ms). Bisa dioverride lewat `VITE_SESSION_HEARTBEAT_MS`. */
const DEFAULT_HEARTBEAT_MS = 60_000;

/**
 * Menjaga sesi pengguna yang sudah login tetap hidup tanpa memuat ulang
 * halaman, dengan dukungan refresh token (14 hari) di backend:
 *
 * - **Heartbeat** — setiap 60 detik mengirim `GET /profile` dengan token.
 *   Saat token 1 jam habis, respons 401 ditangani api-client: refresh
 *   token ditukar secara otomatis lalu request diulang, sehingga pengguna
 *   tidak tergeser dari dashboard. Bila sesi benar-benar berakhir, storage
 *   dibersihkan dan pengguna diarahkan ke halaman beranda sebagai
 *   pengunjung yang belum login.
 * - **Fokus tab** — langsung ping begitu tab terlihat kembali, jadi
 *   pengguna yang berpindah tab tidak menunggu heartbeat.
 * - **TTL refresh** — logout otomatis hanya di batas kedaluwarsa refresh
 *   token (`dondu_refresh_expires_at`), bukan di batas token 1 jam;
 *   bahkan bila pengguna idle. Bila sesi lama tanpa refresh token,
 *   jatuh kembali ke `dondu_token_expires_at`.
 */
export function SessionWatchdog() {
  useEffect(() => {
    const heartbeatMs =
      Number(import.meta.env.VITE_SESSION_HEARTBEAT_MS) || DEFAULT_HEARTBEAT_MS;

    let inFlight = false;
    let ttlTimeout: number | undefined;

    const ping = async () => {
      const token = getAuthToken();
      if (!token || inFlight || document.visibilityState === "hidden") return;

      inFlight = true;
      try {
        await apiGet("profile", { token });
      } catch {
        // 401 → apiRequest sudah mencoba refresh token; bila sesi berakhir
        // ia memanggil handleSessionExpired() dan listener global mengarahkan
        // ke beranda (status belum login).
        // Galat lain (jaringan, server 5xx) diabaikan dan dicoba ulang
        // pada heartbeat berikutnya.
      } finally {
        inFlight = false;
      }
    };

    const armTtl = () => {
      if (ttlTimeout !== undefined) {
        window.clearTimeout(ttlTimeout);
        ttlTimeout = undefined;
      }

      let token: string | null = null;
      let rawExpiresAt: string | null = null;
      try {
        token = getAuthToken();
        rawExpiresAt =
          localStorage.getItem(STORAGE_KEYS.refreshExpiresAt) ??
          localStorage.getItem(STORAGE_KEYS.tokenExpiresAt);
      } catch {
        // Penyimpanan tidak tersedia; tidak ada timer yang bisa ditata.
      }
      if (!token || !rawExpiresAt) return;

      const delay = Number(rawExpiresAt) - Date.now();
      if (!Number.isFinite(delay) || delay <= 0) {
        // Sudah lewat: heartbeat atau request berikutnya menangani 401-nya.
        return;
      }

      // Hanya aktif bila token belum diganti login baru.
      ttlTimeout = window.setTimeout(() => {
        ttlTimeout = undefined;
        if (getAuthToken() === token) {
          handleSessionExpired();
        }
      }, delay);
    };

    armTtl();

    const intervalId = window.setInterval(() => {
      void ping();
    }, heartbeatMs);

    const onVisibility = () => {
      if (document.visibilityState === "visible") void ping();
    };
    document.addEventListener("visibilitychange", onVisibility);

    // Login ulang di tab ini: tata ulang timer TTL dengan batas baru.
    const onSessionRestored = () => armTtl();
    window.addEventListener(SESSION_RESTORED_EVENT, onSessionRestored);

    // Perubahan sesi di tab lain (event storage hanya di-tab lain),
    // termasuk refresh token yang baru ditukar tab lain.
    const onStorage = (event: StorageEvent) => {
      if (
        event.key === STORAGE_KEYS.token ||
        event.key === STORAGE_KEYS.tokenExpiresAt ||
        event.key === STORAGE_KEYS.refreshToken ||
        event.key === STORAGE_KEYS.refreshExpiresAt
      ) {
        armTtl();
      }

      // Sesi dihapus dari tab lain (logout atau `localStorage.clear()`):
      // tab ini ikut dianggap berakhir, sehingga pengguna tidak tertinggal
      // di halaman terproteksi dengan UI yang tampak masih login. Navbar
      // sudah menangani reset UI-nya lewat event `storage` sendiri.
      const sessionCleared =
        event.newValue === null &&
        (event.key === null || event.key === STORAGE_KEYS.token);

      if (sessionCleared) {
        armTtl();
        window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
      }
    };
    window.addEventListener("storage", onStorage);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener(SESSION_RESTORED_EVENT, onSessionRestored);
      window.removeEventListener("storage", onStorage);
      if (ttlTimeout !== undefined) window.clearTimeout(ttlTimeout);
    };
  }, []);

  return null;
}
