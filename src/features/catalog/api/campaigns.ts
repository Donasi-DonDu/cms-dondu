import { apiGet, type ApiResponse } from "@/shared/lib/api-client";
import type {
  CatalogItem,
  DonationItem,
  PickupLocation,
  DonationActivity,
  HistoryEntry,
} from "@/features/catalog/types";

export interface RawCategory {
  id: string;
  name: string;
}

export interface RawFundraiser {
  id: string;
  name: string;
}

export interface RawCampaignListItem {
  id: string;
  title: string;
  excerpt: string;
  organizer: string;
  category: RawCategory;
  fundraiser: RawFundraiser;
  image: string;
  image_alt: string;
  target_amount: string;
  collected_amount: string;
  donors: number;
  days_left: number;
  deadline: string;
  status: string;
}

export interface RawCampaignListData {
  items: RawCampaignListItem[];
}

export interface CampaignListResult {
  items: CatalogItem[];
  pagination: {
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
  };
}

export interface RawCampaignDetail extends RawCampaignListItem {
  organizer: string;
  location: string;
  tags: string[];
  donation_items?: RawDonationItem[] | null;
  pickup_locations?: RawPickupLocation[] | null;
  comments?: RawComment[] | null;
  replies?: RawReply[] | null;
  recent_donations?: RawDonationActivity[] | null;
  fund_disbursements?: RawHistoryEntry[] | null;
  usage_reports?: RawHistoryEntry[] | null;
}

export interface RawDonationItem {
  name: string;
  description: string;
  note: string;
  tags: string[];
}

export interface RawPickupLocation {
  name: string;
  address: string;
  time: string;
  is_nearest?: boolean;
}

export interface RawComment {
  id: string;
  user_name: string;
  message: string;
  created_at: string;
}

export interface RawReply {
  id: string;
  user_name: string;
  message: string;
  created_at: string;
}

export interface RawDonationActivity {
  name: string;
  text: string;
  date: string;
}

export interface RawHistoryEntry {
  title: string;
  description?: string;
  date: string;
  amount?: string;
  status: string;
}

function parseDecimalString(value: string | null | undefined): number {
  if (!value || typeof value !== "string") return 0;
  const cleaned = value.replace(/[^0-9.,-]/g, "").replace(",", ".");
  const parsed = Number(cleaned);
  return Number.isNaN(parsed) ? 0 : parsed;
}

function toCatalogItem(raw: RawCampaignListItem): CatalogItem {
  return {
    id: raw.id,
    title: raw.title,
    excerpt: raw.excerpt,
    organizer: raw.fundraiser?.name ?? raw.organizer ?? "",
    category: raw.category?.name ?? "",
    location: "",
    tags: [],
    image: raw.image,
    imageAlt: raw.image_alt,
    raised: parseDecimalString(raw.collected_amount),
    target: parseDecimalString(raw.target_amount),
    donors: raw.donors,
    daysLeft: raw.days_left,
    heroDaysLeft: undefined,
    deadline: raw.deadline,
    status: raw.status,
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
  };
}

export async function getCampaigns(
  token: string,
  params?: { page?: number; per_page?: number; search?: string; category?: string },
): Promise<CampaignListResult> {
  const searchParams = new URLSearchParams();
  if (params?.page) searchParams.set("page", String(params.page));
  if (params?.per_page) searchParams.set("per_page", String(params.per_page));
  if (params?.search) searchParams.set("search", params.search);
  if (params?.category) searchParams.set("category", params.category);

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
    items: (payload.data?.items ?? []).map(toCatalogItem),
    pagination,
  };
}

export async function getCampaignDetail(
  id: string,
  token: string,
): Promise<CampaignDetailResult> {
  const payload = await apiGet<ApiResponse<RawCampaignDetail>>(`campaigns/${id}`, { token });

  const raw = payload.data;

  return {
    campaign: {
      ...toCatalogItem(raw),
      location: raw.location ?? "",
      tags: raw.tags ?? [],
      donationItems: (raw.donation_items ?? []).map((item) => ({
        name: item.name,
        description: item.description,
        note: item.note,
        tags: item.tags,
      })),
      pickupLocations: (raw.pickup_locations ?? []).map((loc) => ({
        name: loc.name,
        address: loc.address,
        time: loc.time,
        isNearest: loc.is_nearest,
      })),
      comments: (raw.comments ?? []).map((c) => ({
        id: c.id,
        userName: c.user_name,
        message: c.message,
        createdAt: c.created_at,
      })),
      replies: (raw.replies ?? []).map((r) => ({
        id: r.id,
        userName: r.user_name,
        message: r.message,
        createdAt: r.created_at,
      })),
      recentDonations: (raw.recent_donations ?? []).map((d) => ({
        name: d.name,
        text: d.text,
        date: d.date,
      })),
      fundDisbursements: (raw.fund_disbursements ?? []).map((d) => ({
        title: d.title ?? "",
        description: d.description ?? "",
        date: d.date,
        amount: d.amount,
        status: d.status,
      })),
      usageReports: (raw.usage_reports ?? []).map((d) => ({
        title: d.title ?? "",
        description: d.description ?? "",
        date: d.date,
        amount: d.amount,
        status: d.status,
      })),
    },
  };
}