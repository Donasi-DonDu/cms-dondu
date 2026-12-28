import { useEffect } from "react";

import { STORAGE_KEYS } from "@/shared/constants/storage";
import {
  apiGet,
  getAuthToken,
  handleSessionExpired,
  SESSION_EXPIRED_EVENT,
  SESSION_RESTORED_EVENT,
} from "@/shared/lib/api-client";
import { AUTH_CHANGED_EVENT } from "@/shared/lib/auth";

const DEFAULT_HEARTBEAT_MS = 60_000;
const PROFILE_REFETCH_MIN_MS = 3 * 60 * 1000;

export function SessionWatchdog() {
  useEffect(() => {
    const heartbeatMs =
      Number(import.meta.env.VITE_SESSION_HEARTBEAT_MS) || DEFAULT_HEARTBEAT_MS;
    const profileRefetchMinMs = Math.max(PROFILE_REFETCH_MIN_MS, heartbeatMs);

    let inFlight = false;
    let ttlTimeout: number | undefined;
    let lastProfileFetchMs = 0;
    let lastToken: string | null = null;

    const resetProfileThrottle = () => {
      lastProfileFetchMs = 0;
      lastToken = null;
    };

    const ping = async () => {
      const token = getAuthToken();
      if (!token) {
        resetProfileThrottle();
        return;
      }
      if (token !== lastToken) {
        lastToken = token;
        lastProfileFetchMs = 0;
      }
      if (inFlight || document.visibilityState === "hidden") return;

      const now = Date.now();
      if (now - lastProfileFetchMs < profileRefetchMinMs) return;

      inFlight = true;
      lastProfileFetchMs = now;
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
    const onSessionRestored = () => {
      resetProfileThrottle();
      armTtl();
    };
    window.addEventListener(SESSION_RESTORED_EVENT, onSessionRestored);

    // Logout / sesi berakhir di tab ini: buka kembali jendela throttle.
    const onAuthChanged = () => resetProfileThrottle();
    window.addEventListener(AUTH_CHANGED_EVENT, onAuthChanged);

    const onSessionExpired = () => resetProfileThrottle();
    window.addEventListener(SESSION_EXPIRED_EVENT, onSessionExpired);

    const onStorage = (event: StorageEvent) => {
      if (
        event.key === STORAGE_KEYS.token ||
        event.key === STORAGE_KEYS.tokenExpiresAt ||
        event.key === STORAGE_KEYS.refreshToken ||
        event.key === STORAGE_KEYS.refreshExpiresAt
      ) {
        resetProfileThrottle();
        armTtl();
      }

      const sessionCleared =
        event.newValue === null &&
        (event.key === null || event.key === STORAGE_KEYS.token);

      if (sessionCleared) {
        resetProfileThrottle();
        armTtl();
        window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
      }
    };
    window.addEventListener("storage", onStorage);

    return () => {
      resetProfileThrottle();
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener(SESSION_RESTORED_EVENT, onSessionRestored);
      window.removeEventListener(AUTH_CHANGED_EVENT, onAuthChanged);
      window.removeEventListener(SESSION_EXPIRED_EVENT, onSessionExpired);
      window.removeEventListener("storage", onStorage);
      if (ttlTimeout !== undefined) window.clearTimeout(ttlTimeout);
    };
  }, []);

  return null;
}
