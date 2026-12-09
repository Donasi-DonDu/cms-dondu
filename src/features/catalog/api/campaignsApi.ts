import { CATALOG_ITEMS } from "@/features/catalog/data/catalog";
import type { CatalogItem } from "@/features/catalog/types";
import { buildUrl } from "@/shared/lib/api-client";

export interface CampaignPaginationMeta {
  currentPage: number;
  perPage: number;
  total: number;
  lastPage: number;
}

export interface SearchCampaignsParams {
  search?: string;
  categoryId?: number;
  status?: string;
  page?: number;
  perPage?: number;
  signal?: AbortSignal;
}

export interface SearchCampaignsResult {
  items: CatalogItem[];
  pagination: CampaignPaginationMeta;
  fromFallback: boolean;
}

interface ApiPaginationRaw {
  current_page?: number;
  per_page?: number;
  total?: number;
  last_page?: number;
}

interface ApiCampaignsEnvelope {
  success?: boolean;
  meta?: {
    pagination?: ApiPaginationRaw;
  };
  data?: unknown;
}

function toNumber(value: unknown, fallback = 0): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

/** `progress_percentage` backend bila tersedia (number/string valid); `undefined` bila tidak ada. */
function toOptionalNumber(value: unknown): number | undefined {
  if (typeof value === "number") return Number.isFinite(value) ? value : undefined;
  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return undefined;
}

function toStringValue(value: unknown, fallback = ""): string {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function computeDaysLeft(endDate: unknown): number {
  if (typeof endDate !== "string" || !endDate.trim()) return 7;
  const targetMs = Date.parse(endDate);
  if (Number.isNaN(targetMs)) return 7;
  const diff = Math.ceil((targetMs - Date.now()) / (1000 * 60 * 60 * 24));
  return Math.max(0, diff);
}

function extractCategoryLabel(raw: Record<string, unknown>): string {
  if (typeof raw.category === "string" && raw.category.trim()) {
    return raw.category.trim();
  }
  if (raw.category && typeof raw.category === "object") {
    const name = toStringValue((raw.category as Record<string, unknown>).name);
    if (name) return name;
  }
  return toStringValue(raw.category_name, "Sosial");
}

function extractOrganizer(raw: Record<string, unknown>): string {
  if (typeof raw.organizer === "string" && raw.organizer.trim()) {
    return raw.organizer.trim();
  }
  for (const key of ["fundraiser", "user", "creator"]) {
    const nested = raw[key];
    if (nested && typeof nested === "object") {
      const name = toStringValue((nested as Record<string, unknown>).name);
      if (name) return name;
    }
  }
  return toStringValue(raw.fundraiser_name, "Penggalang Terverifikasi");
}

function mapApiCampaign(raw: unknown, index: number): CatalogItem | null {
  if (!raw || typeof raw !== "object") return null;
  const record = raw as Record<string, unknown>;

  const idValue = record.id ?? `api-${index}`;
  const id = String(idValue);
  const title = toStringValue(record.title, "Campaign Donasi");
  const excerpt = toStringValue(
    record.excerpt ?? record.description,
    "Mari bantu campaign ini melalui Dondu.",
  );
  const category = extractCategoryLabel(record);
  const organizer = extractOrganizer(record);
  const location = toStringValue(record.location ?? record.city, "Indonesia");

  const rawTags = Array.isArray(record.tags)
    ? record.tags.filter((t): t is string => typeof t === "string" && t.trim().length > 0)
    : [];
  const tags = rawTags.length > 0 ? rawTags : [category];

  const image = toStringValue(
    record.poster_url ?? record.image_url ?? record.image ?? record.poster,
    "/landing/karhutla.jpg",
  );
  const imageAlt = toStringValue(record.imageAlt, title);

  const raised = toNumber(
    record.collected_amount ?? record.raised_amount ?? record.raised,
    0,
  );
  const target = toNumber(record.target_amount ?? record.target, 1);
  const donors = toNumber(record.donors_count ?? record.donors, 0);
  const daysLeft =
    record.days_left !== undefined
      ? Math.max(0, toNumber(record.days_left, 7))
      : computeDaysLeft(record.end_date);
  const deadline = toStringValue(record.deadline ?? record.end_date, "");
  const status = toStringValue(record.status, "active");
  const progressPercentage = toOptionalNumber(record.progress_percentage);

  return {
    id,
    title,
    excerpt,
    organizer,
    category,
    tags,
    image,
    imageAlt,
    raised,
    target,
    donors,
    progressPercentage,
    daysLeft,
    location,
    deadline,
    status,
  };
}

function filterFallbackCampaigns(
  search: string,
  page: number,
  perPage: number,
): SearchCampaignsResult {
  const keyword = search.trim().toLowerCase();
  const filtered = CATALOG_ITEMS.filter((item) => {
    if (!keyword) return true;
    return [
      item.title,
      item.excerpt,
      item.organizer,
      item.category,
      item.location,
      ...item.tags,
    ]
      .join(" ")
      .toLowerCase()
      .includes(keyword);
  });

  const total = filtered.length;
  const lastPage = Math.max(1, Math.ceil(total / perPage));
  const safePage = Math.min(Math.max(1, page), lastPage);
  const items = filtered.slice((safePage - 1) * perPage, safePage * perPage);

  return {
    items,
    pagination: {
      currentPage: safePage,
      perPage,
      total,
      lastPage,
    },
    fromFallback: true,
  };
}

/**
 * Mengambil daftar campaign aktif dari endpoint publik `GET /api/campaigns`.
 * Menggunakan fallback ke data katalog lokal apabila API belum terjangkau di lingkungan lokal.
 */
export async function searchCampaigns({
  search = "",
  categoryId,
  status = "active",
  page = 1,
  perPage = 8,
  signal,
}: SearchCampaignsParams = {}): Promise<SearchCampaignsResult> {
  const params = new URLSearchParams();
  if (search.trim()) params.set("search", search.trim());
  if (categoryId !== undefined) params.set("category_id", String(categoryId));
  if (status) params.set("status", status);
  params.set("page", String(page));
  params.set("per_page", String(perPage));

  try {
    const response = await fetch(buildUrl(`campaigns?${params.toString()}`), {
      method: "GET",
      headers: {
        Accept: "application/json",
        "ngrok-skip-browser-warning": "true",
      },
      signal,
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const payload = (await response.json()) as ApiCampaignsEnvelope;
    const rawList = Array.isArray(payload?.data)
      ? payload.data
      : payload?.data &&
          typeof payload.data === "object" &&
          Array.isArray((payload.data as { data?: unknown[] }).data)
        ? (payload.data as { data: unknown[] }).data
        : [];

    const items = rawList
      .map((entry, idx) => mapApiCampaign(entry, idx))
      .filter((entry): entry is CatalogItem => entry !== null);

    const rawPagination = payload?.meta?.pagination;
    const total = toNumber(rawPagination?.total, items.length);
    const resolvedPerPage = Math.max(1, toNumber(rawPagination?.per_page, perPage));
    const lastPage = Math.max(
      1,
      toNumber(rawPagination?.last_page, Math.ceil(total / resolvedPerPage)),
    );
    const currentPage = Math.min(
      Math.max(1, toNumber(rawPagination?.current_page, page)),
      lastPage,
    );

    return {
      items,
      pagination: {
        currentPage,
        perPage: resolvedPerPage,
        total,
        lastPage,
      },
      fromFallback: false,
    };
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }

    return filterFallbackCampaigns(search, page, perPage);
  }
}

/**
 * Mengambil detail satu campaign publik dari `GET /api/campaigns/{id}`.
 * Mengembalikan `null` bila gagal atau tidak ditemukan.
 */
export async function fetchCampaignById(
  id: string,
  signal?: AbortSignal,
): Promise<CatalogItem | null> {
  if (!/^\d+$/.test(id.trim())) return null;

  try {
    const response = await fetch(buildUrl(`campaigns/${id}`), {
      method: "GET",
      headers: {
        Accept: "application/json",
        "ngrok-skip-browser-warning": "true",
      },
      signal,
    });

    if (!response.ok) return null;
    const payload = (await response.json()) as { data?: unknown };
    return mapApiCampaign(payload?.data ?? payload, 0);
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }
    return null;
  }
}
