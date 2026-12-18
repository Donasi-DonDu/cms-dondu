import { apiGet, apiPost, apiDelete, getAuthToken, type ApiResponse } from "@/shared/lib/api-client";
import type {
  CatalogItem,
  DonationItem,
  PickupLocation,
  DonationActivity,
  HistoryEntry,
} from "@/features/catalog/types";

export interface RawCategory {
  id: number;
  name: string;
  slug: string;
  icon: string;
}

export interface RawFundraiser {
  id: number;
  name: string;
  verified: boolean;
  phone?: string;
  campaigns_count?: number;
}

export interface RawCampaignListItem {
  id: number;
  poster_url: string;
  title: string;
  description: string;
  category: RawCategory;
  donation_type: string;
  target_amount: string;
  collected_amount: string;
  progress_percentage?: number;
  donor_count: number;
  start_date: string;
  end_date: string;
  days_remaining: number;
  is_bookmarked: boolean;
  fundraiser: RawFundraiser;
}

/** Response list campaign: data langsung array, bukan { items: [...] }. */
export interface RawCampaignListData extends Array<RawCampaignListItem> {}

export interface CampaignListResult {
  items: CatalogItem[];
  pagination: {
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
  };
}

/* ── Tipe-tipe detail yang berbeda dari list ── */

export interface RawItemRequirement {
  id: number;
  item_category_id: number;
  item_name: string;
  specification: string;
  accepted_conditions: string[];
  unit: string;
  target_quantity: number;
  collected_quantity: number;
  progress_percentage: number;
}

export interface RawDropoffLocation {
  id: number;
  name: string;
  address: string;
  city: string;
  latitude: string;
  longitude: string;
  pic_name: string;
  pic_phone: string;
  operational_hours: string;
}

export interface RawNestedReply {
  id: number;
  campaign_id: number;
  user_id: number;
  user_name: string;
  user_avatar: string | null;
  is_fundraiser: boolean;
  parent_id: number | null;
  content: string;
  created_at: string;
}

export interface RawComment {
  id: number;
  campaign_id: number;
  user_id: number;
  user_name: string;
  user_avatar: string | null;
  is_fundraiser: boolean;
  parent_id: number | null;
  content: string;
  replies: RawNestedReply[];
  created_at: string;
}

export interface RawRecentDonation {
  type: string;
  donor_name: string;
  amount: number;
  message: string;
  received_at: string;
}

export interface RawDisbursement {
  id: number;
  campaign_id: number;
  withdrawal_id: number | null;
  report_type: string;
  title: string;
  description: string;
  amount_used: number;
  items_distributed: unknown;
  receipt_image_url: string | null;
  reported_at: string;
  created_at: string;
}

export interface RawUsageReport {
  id: number;
  campaign_id: number;
  withdrawal_id: number | null;
  report_type: string;
  title: string;
  description: string;
  amount_used: number;
  items_distributed: unknown;
  receipt_image_url: string | null;
  reported_at: string;
  created_at: string;
}

export interface RawCampaignDetail extends RawCampaignListItem {
  purpose: string;
  beneficiaries: string;
  fund_usage_plan: string;
  item_requirements: RawItemRequirement[];
  dropoff_locations: RawDropoffLocation[];
  comments: RawComment[];
  comments_count: number;
  recent_donations: RawRecentDonation[];
  disbursements: RawDisbursement[];
  usage_reports: RawUsageReport[];
}

/* ── Mapping helpers ── */

function parseDecimalString(value: string | null | undefined): number {
  if (!value || typeof value !== "string") return 0;
  const cleaned = value.replace(/[^0-9.,-]/g, "").replace(",", ".");
  const parsed = Number(cleaned);
  return Number.isNaN(parsed) ? 0 : parsed;
}

/** `progress_percentage` backend bisa number, string, atau null; hanya dipakai bila valid. */
function toOptionalNumber(value: string | number | null | undefined): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return undefined;
}

function toCatalogItem(raw: RawCampaignListItem): CatalogItem {
  return {
    id: String(raw.id),
    title: raw.title,
    excerpt: raw.description ?? "",
    organizer: raw.fundraiser?.name ?? "",
    category: raw.category?.name ?? "",
    location: "",
    tags: [],
    image: raw.poster_url ?? "",
    imageAlt: raw.category?.name ?? "",
    raised: parseDecimalString(raw.collected_amount),
    target: parseDecimalString(raw.target_amount),
    donors: raw.donor_count ?? 0,
    progressPercentage: toOptionalNumber(raw.progress_percentage),
    daysLeft: raw.days_remaining ?? 0,
    heroDaysLeft: undefined,
    deadline: raw.end_date ?? "",
    status: "Aktif",
  };
}

function formatRupiah(amount: number): string {
  return `Rp ${amount.toLocaleString("id-ID")}`;
}

function formatDate(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

function toCampaignDetailItem(
  raw: RawCampaignDetail,
): CampaignDetailResult["campaign"] {
  // ── Dasar (sama dengan list) ──
  const base = toCatalogItem(raw);

  // ── Item Requirements → DonationItem fallback (spec sebagai description, conditions sebagai tags) ──
  const donationItems: DonationItem[] = (raw.item_requirements ?? []).map(
    (item) => ({
      name: item.item_name,
      description: item.specification,
      note: `${formatRupiah(item.collected_quantity)} / ${formatRupiah(item.target_quantity)} ${item.unit}`,
      tags: item.accepted_conditions.map((c) => c.replace("_", " ")),
    }),
  );

  // ── Dropoff Locations → PickupLocation ──
  const pickupLocations: PickupLocation[] = (raw.dropoff_locations ?? []).map(
    (loc) => ({
      name: loc.name,
      address: loc.address,
      time: loc.operational_hours,
      isNearest: false,
    }),
  );

  // ── Comments ──
  const comments = (raw.comments ?? []).map((c) => ({
    id: String(c.id),
    userName: c.user_name,
    message: c.content,
    createdAt: c.created_at,
  }));

  // ── Recent Donations → DonationActivity ──
  const recentDonations: DonationActivity[] = (raw.recent_donations ?? []).map(
    (d) => ({
      name: d.donor_name,
      text:
        d.type === "money"
          ? `telah mendonasikan uang sebesar ${formatRupiah(d.amount)} untuk campaign ini.`
          : `telah mendonasikan barang untuk campaign ini.`,
      date: formatDate(d.received_at),
    }),
  );

  // ── Disbursements → HistoryEntry ──
  const fundDisbursements: HistoryEntry[] = (raw.disbursements ?? []).map(
    (d) => ({
      title: d.title ?? "",
      description: d.description ?? "",
      date: formatDate(d.reported_at),
      amount: formatRupiah(d.amount_used),
      status: "Terverifikasi",
    }),
  );

  // ── Usage Reports → HistoryEntry ──
  const usageReports: HistoryEntry[] = (raw.usage_reports ?? []).map((u) => ({
    title: u.title ?? "",
    description: u.description ?? "",
    date: formatDate(u.reported_at),
    amount: formatRupiah(u.amount_used),
    status: "Terverifikasi",
  }));

  return {
    ...base,
    location: "",
    tags: [base.category],
    donationItems,
    pickupLocations,
    comments,
    replies: [],
    recentDonations,
    fundDisbursements,
    usageReports,
    purpose: raw.purpose ?? undefined,
    beneficiaries: raw.beneficiaries ?? undefined,
    fundUsagePlan: raw.fund_usage_plan ?? undefined,
  };
}

export interface CampaignDetailResult {
  campaign: CatalogItem & {
    location: string;
    tags: string[];
    donationItems: DonationItem[];
    pickupLocations: PickupLocation[];
    comments: { id: string; userName: string; message: string; createdAt: string }[];
    replies: { id: string; userName: string; message: string; createdAt: string }[];
    recentDonations: DonationActivity[];
    fundDisbursements: HistoryEntry[];
    usageReports: HistoryEntry[];
    purpose?: string;
    beneficiaries?: string;
    fundUsagePlan?: string;
  };
}

/* ── Public API functions ── */

export async function getCampaigns(
  token: string,
  params?: { page?: number; per_page?: number; search?: string; category?: string; categoryId?: number | string },
): Promise<CampaignListResult> {
  const searchParams = new URLSearchParams();
  if (params?.page) searchParams.set("page", String(params.page));
  if (params?.per_page) searchParams.set("per_page", String(params.per_page));
  if (params?.search) searchParams.set("search", params.search);

  // Kirim category_id (angka) bila tersedia; kalau hanya nama kategori, biarkan tanpa filter
  const categoryId = params?.categoryId ?? params?.category;
  if (categoryId !== undefined && categoryId !== null) {
    const id = typeof categoryId === "number" ? categoryId : Number(categoryId);
    if (!Number.isNaN(id)) searchParams.set("category_id", String(id));
  }

  const path = searchParams.toString()
    ? `campaigns?${searchParams.toString()}`
    : "campaigns";

  const payload = await apiGet<ApiResponse<RawCampaignListData>>(path, { token });

  const pagination = payload.meta?.pagination ?? {
    current_page: 1,
    per_page: 8,
    total: 0,
    last_page: 1,
  };

  return {
    items: (payload.data ?? []).map(toCatalogItem),
    pagination,
  };
}

export async function getCampaignDetail(
  id: string,
  token: string,
): Promise<CampaignDetailResult> {
  const payload = await apiGet<ApiResponse<RawCampaignDetail>>(
    `campaigns/${id}`,
    { token },
  );
  return { campaign: toCampaignDetailItem(payload.data) };
}

/**
 * Fetch comments untuk campaign tertentu.
 * Menangani dua bentuk response: langsung array atau { items: [...] }.
 */
export async function getComments(
  campaignId: string,
): Promise<RawComment[]> {
  const token = getAuthToken();
  const payload = await apiGet<ApiResponse<unknown>>(
    `campaigns/${campaignId}/comments`,
    token ? { token } : undefined,
  );
  const data = payload.data;
  if (Array.isArray(data)) return data as RawComment[];
  if (data && typeof data === "object" && "items" in data) {
    return ((data as { items: RawComment[] }).items ?? []) as RawComment[];
  }
  return [];
}

export async function postComment(
  campaignId: string,
  message: string,
  token: string,
): Promise<RawComment> {
  const payload = await apiPost<ApiResponse<RawComment>>(
    `campaigns/${campaignId}/comments`,
    { content: message },
    { token },
  );
  return payload.data;
}

/** Soft-delete komentar milik sendiri (atau admin) via `DELETE /api/comments/{id}`. */
export async function deleteComment(
  commentId: string | number,
  token: string,
): Promise<void> {
  await apiDelete(`comments/${commentId}`, { token });
}

/* ── Bookmark API ── */

/** Status bookmark saat ini untuk satu campaign (dipakai di CampaignCard / DonationProgressCard). */
export async function getBookmarkStatus(
  campaignId: string,
  token: string,
): Promise<boolean> {
  try {
    const payload = await apiGet<ApiResponse<unknown>>(`bookmarks`, { token });
    const data = payload.data as
      | { data?: unknown }
      | Array<Record<string, unknown>>
      | null
      | undefined;
    const entries: Array<Record<string, unknown>> = Array.isArray(data)
      ? data
      : Array.isArray(data?.data)
        ? (data.data as Array<Record<string, unknown>>)
        : [];
    return entries.some((b) => {
      // Bentuk resmi: objek campaign (id = campaign id).
      // Bentuk lama: baris bookmark { id: <bookmark id>, campaign_id }.
      const id = b?.campaign_id ?? b?.id;
      return id !== undefined && id !== null && Number(id) === Number(campaignId);
    });
  } catch {
    return false;
  }
}

/** Toggle bookmark satu campaign — idempotent (POST /bookmarks). */
export async function toggleBookmark(
  campaignId: string,
  token: string,
): Promise<void> {
  // Idempoten: cek dulu, jika sudah bookmark delete, kalau belum add
  const already = await getBookmarkStatus(campaignId, token);
  if (already) {
    await apiDelete(`bookmarks/${campaignId}`, { token });
  } else {
    await apiPost<ApiResponse<null>>(
      `bookmarks`,
      { campaign_id: Number(campaignId) },
      { token },
    );
  }
}

/** Daftar campaign yang di-bookmark user (paginasi). */
export async function getBookmarks(
  token: string,
  params?: { page?: number; per_page?: number },
): Promise<{ items: CatalogItem[]; pagination: { current_page: number; per_page: number; total: number; last_page: number } }> {
  const searchParams = new URLSearchParams();
  if (params?.page) searchParams.set("page", String(params.page));
  if (params?.per_page) searchParams.set("per_page", String(params.per_page));

  const path = searchParams.toString()
    ? `bookmarks?${searchParams.toString()}`
    : "bookmarks";

  const payload = await apiGet<ApiResponse<unknown>>(path, { token });
  const data = payload.data as
    | { data?: unknown; meta?: { pagination?: { current_page: number; per_page: number; total: number; last_page: number } } }
    | Array<Record<string, unknown>>
    | null
    | undefined;

  // Bentuk resmi: data = { data: [objek campaign lengkap], meta: { pagination } }
  // (format sama seperti GET /campaigns). Bentuk array langsung juga didukung.
  const entries: Array<Record<string, unknown>> = Array.isArray(data)
    ? data
    : Array.isArray(data?.data)
      ? (data.data as Array<Record<string, unknown>>)
      : [];

  const pagination = (!Array.isArray(data) && data?.meta?.pagination) || {
    current_page: 1,
    per_page: entries.length,
    total: entries.length,
    last_page: 1,
  };

  const items = (
    await Promise.all(
      entries.map(async (entry) => {
        // Objek campaign lengkap (ada id + title): pakai langsung, tanpa fetch ulang.
        if (entry && entry.id != null && typeof entry.title === "string") {
          return toCatalogItem(entry as unknown as RawCampaignListItem);
        }

        // Bentuk lama { campaign_id }: baru fetch detail per entri.
        const campaignId = entry?.campaign_id ?? entry?.id;
        if (campaignId === undefined || campaignId === null) return null;
        try {
          const det = await apiGet<ApiResponse<RawCampaignDetail>>(
            `campaigns/${campaignId}`,
            { token },
          );
          return det.data ? toCatalogItem(det.data) : null;
        } catch {
          return null;
        }
      }),
    )
  ).filter((i): i is CatalogItem => i !== null);

  return { items, pagination };
}

/** Ekstrak daftar kategori unik dari respons daftar campaign. */
export function extractCategoriesFromList(
  rawItems: RawCampaignListItem[],
): RawCategory[] {
  const seen = new Map<number, RawCategory>();
  for (const item of rawItems) {
    if (item.category && item.category.id != null && !seen.has(item.category.id)) {
      seen.set(item.category.id, item.category);
    }
  }
  return Array.from(seen.values());
}
