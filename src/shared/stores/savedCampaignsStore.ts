import { create } from "zustand";

import { addBookmark, removeBookmark } from "@/features/catalog/api/campaigns";
import { getAuthToken } from "@/shared/lib/api-client";

const STORAGE_KEY = "dondu-saved-campaigns";
const CHANGE_EVENT = "dondu:saved-campaigns-changed";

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

interface SavedCampaignsState {
  savedIds: string[];
  toggle: (id: string) => void;
}

export const useSavedCampaignsStore = create<SavedCampaignsState>(
  (set, get) => ({
    savedIds: readSavedCampaignIds(),

    toggle: (id) => {
      const { savedIds } = get();
      const isRemoving = savedIds.includes(id);
      const next = isRemoving
        ? savedIds.filter((item) => item !== id)
        : [...savedIds, id];

      // Optimistic update lokal dulu agar ikon langsung merespons.
      set({ savedIds: next });
      writeSavedIds(next);
      window.dispatchEvent(new Event(CHANGE_EVENT));

      // Tamu (belum login): cukup lokal, server tidak punya sesi untuk disimpan.
      const token = getAuthToken();
      if (!token) return;

      const sync = isRemoving ? removeBookmark(id, token) : addBookmark(id, token);

      void sync.catch(() => {
        set({ savedIds });
        writeSavedIds(savedIds);
        window.dispatchEvent(new Event(CHANGE_EVENT));
      });
    },
  }),
);

function syncFromStorage(): void {
  const next = readSavedCampaignIds();
  const current = useSavedCampaignsStore.getState().savedIds;

  const unchanged =
    next.length === current.length &&
    next.every((id, index) => id === current[index]);

  if (!unchanged) {
    useSavedCampaignsStore.setState({ savedIds: next });
  }
}

window.addEventListener(CHANGE_EVENT, syncFromStorage);
window.addEventListener("storage", syncFromStorage);
