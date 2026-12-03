const SEARCH_HISTORY_KEY = "dondu-search-history";
const MAX_HISTORY = 8;

export function getSearchHistory(): string[] {
  try {
    const saved = localStorage.getItem(SEARCH_HISTORY_KEY);
    if (!saved) return [];

    const parsed: unknown = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (item): item is string => typeof item === "string" && item.trim().length > 0,
    );
  } catch {
    return [];
  }
}

export function saveSearchHistory(value: string): string[] {
  const keyword = value.trim();
  if (!keyword) return getSearchHistory();

  const history = getSearchHistory();
  const updated = [
    keyword,
    ...history.filter((item) => item.toLowerCase() !== keyword.toLowerCase()),
  ].slice(0, MAX_HISTORY);

  try {
    localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(updated));
  } catch {
    // Abaikan jika localStorage tidak tersedia.
  }

  return updated;
}

export function removeSearchHistoryItem(value: string): string[] {
  const updated = getSearchHistory().filter((item) => item !== value);

  try {
    localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(updated));
  } catch {
    // Abaikan jika penyimpanan gagal.
  }

  return updated;
}

export function clearSearchHistory(): string[] {
  try {
    localStorage.removeItem(SEARCH_HISTORY_KEY);
  } catch {
    // Abaikan jika penyimpanan gagal.
  }

  return [];
}
