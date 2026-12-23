import { create } from "zustand";

import {
  addBookmark,
  getBookmarks,
  removeBookmark,
} from "@/features/catalog/api/campaigns";
import type { CatalogItem } from "@/features/catalog/types";
import { STORAGE_KEYS } from "@/shared/constants/storage";
import {
  SESSION_EXPIRED_EVENT,
  SESSION_RESTORED_EVENT,
  getAuthToken,
} from "@/shared/lib/api-client";
import { AUTH_CHANGED_EVENT } from "@/shared/lib/auth";

const STORAGE_KEY = "dondu-saved-campaigns";
const PENDING_STORAGE_KEY = "dondu-saved-guest-pending";

function readIds(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];

    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

function writeIds(key: string, ids: string[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(ids));
  } catch {
    // Penyimpanan opsional; status tetap hidup di memori.
  }
}

export function readSavedCampaignIds(): string[] {
  return readIds(STORAGE_KEY);
}

export function readPendingGuestIds(): string[] {
  return readIds(PENDING_STORAGE_KEY);
}

function writeSavedIds(ids: string[]): void {
  writeIds(STORAGE_KEY, ids);
}

function writePendingGuestIds(ids: string[]): void {
  writeIds(PENDING_STORAGE_KEY, ids);
}

interface SavedCampaignsState {
  savedIds: string[];
  version: number;
  toggle: (id: string) => void;
  hydrate: (ids: string[]) => void;
}

export const useSavedCampaignsStore = create<SavedCampaignsState>(
  (set, get) => ({
    savedIds: readSavedCampaignIds(),
    version: 0,

    hydrate: (ids) => {
      set({ savedIds: ids });
      writeSavedIds(ids);
    },

    toggle: (id) => {
      const { savedIds, version } = get();
      const isRemoving = savedIds.includes(id);
      const next = isRemoving
        ? savedIds.filter((item) => item !== id)
        : [...savedIds, id];

      // Optimistic update lokal dulu agar ikon langsung merespons.
      set({ savedIds: next, version: version + 1 });
      writeSavedIds(next);

      if (isRemoving) {
        const pending = readPendingGuestIds();
        if (pending.includes(id)) {
          writePendingGuestIds(pending.filter((item) => item !== id));
        }
      }

      // Tamu (belum login): cukup lokal, server tidak punya sesi untuk disimpan.
      const token = getAuthToken();
      if (!token) {
        if (!isRemoving) {
          const pending = readPendingGuestIds();
          if (!pending.includes(id)) {
            writePendingGuestIds([...pending, id]);
          }
        }
        return;
      }

      const request = isRemoving
        ? removeBookmark(id, token)
        : addBookmark(id, token);

      void request.catch(() => {
        const current = get();
        const rolledBack = isRemoving
          ? current.savedIds.includes(id)
            ? current.savedIds
            : [...current.savedIds, id]
          : current.savedIds.filter((item) => item !== id);

        set({ savedIds: rolledBack, version: current.version + 1 });
        writeSavedIds(rolledBack);
      });
    },
  }),
);

async function fetchAllBookmarks(token: string): Promise<CatalogItem[]> {
  const first = await getBookmarks(token, { per_page: 50 });
  const items = [...first.items];

  for (let page = 2; page <= first.pagination.last_page; page += 1) {
    const result = await getBookmarks(token, { page, per_page: 50 });
    items.push(...result.items);
  }

  return items;
}

let syncInFlight: Promise<CatalogItem[]> | null = null;

export async function syncFromServer(token: string): Promise<CatalogItem[]> {
  if (syncInFlight) return syncInFlight;

  const task = (async () => {
    const startVersion = useSavedCampaignsStore.getState().version;
    let items = await fetchAllBookmarks(token);

    // Migrasi bookmark tamu: hanya tambah yang belum ada di server.
    const pending = readPendingGuestIds();
    if (pending.length > 0) {
      const knownIds = new Set(items.map((item) => item.id));
      const missing = pending.filter((id) => !knownIds.has(id));
      const failed: string[] = [];

      await Promise.all(
        missing.map(async (id) => {
          try {
            await addBookmark(id, token);
          } catch {
            failed.push(id);
          }
        }),
      );

      writePendingGuestIds(failed);
      if (missing.length > failed.length) {
        items = await fetchAllBookmarks(token);
      }
    }

    const serverIds = items.map((item) => item.id);
    const state = useSavedCampaignsStore.getState();
    // Jangan timpa perubahan optimistik yang terjadi selama fetch berlangsung.
    if (state.version === startVersion) {
      state.hydrate(serverIds);
    }

    return items;
  })();

  syncInFlight = task;
  try {
    return await task;
  } finally {
    if (syncInFlight === task) syncInFlight = null;
  }
}

function applySignedOutState(): void {
  useSavedCampaignsStore.getState().hydrate(readPendingGuestIds());
}

function handleAuthChange(): void {
  const token = getAuthToken();
  if (!token) {
    applySignedOutState();
    return;
  }

  void syncFromServer(token).catch(() => {
    // Biarkan data lokal tampil bila server tidak bisa dihubungi.
  });
}

window.addEventListener(AUTH_CHANGED_EVENT, handleAuthChange);
window.addEventListener(SESSION_EXPIRED_EVENT, applySignedOutState);
window.addEventListener(SESSION_RESTORED_EVENT, handleAuthChange);

window.addEventListener("storage", (event) => {
  if (
    event.key === STORAGE_KEY ||
    event.key === PENDING_STORAGE_KEY ||
    event.key === null
  ) {
    useSavedCampaignsStore.setState({ savedIds: readSavedCampaignIds() });
  }

  if (
    event.key === STORAGE_KEYS.token ||
    event.key === STORAGE_KEYS.user ||
    event.key === null
  ) {
    handleAuthChange();
  }
});

if (getAuthToken()) {
  handleAuthChange();
}
