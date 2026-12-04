import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "dondu-saved-campaigns";
const CHANGE_EVENT = "dondu:saved-campaigns-changed";

function readSaved(): string[] {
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

export function useSavedCampaigns() {
  const [savedIds, setSavedIds] = useState<string[]>(readSaved);

  // Sinkronkan semua instance saat ada yang berubah (termasuk tab lain).
  useEffect(() => {
    const sync = () => setSavedIds(readSaved());

    window.addEventListener(CHANGE_EVENT, sync);
    window.addEventListener("storage", sync);

    return () => {
      window.removeEventListener(CHANGE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const toggle = useCallback(
    (id: string) => {
      const next = savedIds.includes(id)
        ? savedIds.filter((item) => item !== id)
        : [...savedIds, id];

      setSavedIds(next);

      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Penyimpanan opsional; status tetap hidup di memori.
      }

      window.dispatchEvent(new Event(CHANGE_EVENT));
    },
    [savedIds],
  );

  const isSaved = useCallback(
    (id: string) => savedIds.includes(id),
    [savedIds],
  );

  return { savedIds, isSaved, toggle };
}
