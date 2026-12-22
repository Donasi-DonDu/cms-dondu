import { useEffect } from "react";

import { STORAGE_KEYS } from "@/shared/constants/storage";
import {
  apiGet,
  getAuthToken,
  handleSessionExpired,
  SESSION_EXPIRED_EVENT,
  SESSION_RESTORED_EVENT,
} from "@/shared/lib/api-client";

const DEFAULT_HEARTBEAT_MS = 60_000;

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

    const onStorage = (event: StorageEvent) => {
      if (
        event.key === STORAGE_KEYS.token ||
        event.key === STORAGE_KEYS.tokenExpiresAt ||
        event.key === STORAGE_KEYS.refreshToken ||
        event.key === STORAGE_KEYS.refreshExpiresAt
      ) {
        armTtl();
      }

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
