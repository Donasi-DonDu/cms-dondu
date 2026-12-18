import { useCallback, useEffect, useState } from "react";

import { toggleBookmark } from "@/features/catalog/api/campaigns";
import { getAuthToken } from "@/shared/lib/api-client";

const STORAGE_KEY = "dondu-saved-campaigns";
const CHANGE_EVENT = "dondu:saved-campaigns-changed";

/** Baca daftar ID campaign tersimpan dari localStorage (bisa dipakai lintas komponen). */
export function readSavedCampaignIds(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

function writeSavedIds(ids: string[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Penyimpanan opsional; status tetap hidup di memori.
  }
}

export function useSavedCampaigns() {
  const [savedIds, setSavedIds] = useState<string[]>(readSavedCampaignIds);

  // Sinkronkan semua instance saat ada yang berubah (termasuk tab lain).
  useEffect(() => {
    const sync = () => setSavedIds(readSavedCampaignIds());

    window.addEventListener(CHANGE_EVENT, sync);
    window.addEventListener("storage", sync);

    return () => {
      window.removeEventListener(CHANGE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const toggle = useCallback(
    (id: string) => {
      const isRemoving = savedIds.includes(id);
      const next = isRemoving
        ? savedIds.filter((item) => item !== id)
        : [...savedIds, id];

      // Optimistic update lokal dulu agar ikon langsung merespons.
      setSavedIds(next);
      writeSavedIds(next);
      window.dispatchEvent(new Event(CHANGE_EVENT));

      // Tamu (belum login): cukup lokal — server tidak punya sesi untuk disimpan.
      const token = getAuthToken();
      if (!token) return;

      // Login: sinkronkan ke server agar muncul di halaman "Donasi Tersimpan".
      // Gagal (offline/dsb) → rollback ke status sebelumnya agar tidak
      // dianggap tersimpan padahal tidak pernah terkirim.
      void toggleBookmark(id, token).catch(() => {
        setSavedIds(savedIds);
        writeSavedIds(savedIds);
        window.dispatchEvent(new Event(CHANGE_EVENT));
      });
    },
    [savedIds],
  );

  const isSaved = useCallback(
    (id: string) => savedIds.includes(id),
    [savedIds],
  );

  return { savedIds, isSaved, toggle };
}
