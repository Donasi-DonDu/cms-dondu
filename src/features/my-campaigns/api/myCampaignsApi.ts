import {
  apiDelete,
  apiGet,
  apiPost,
  apiPut,
  getAuthToken,
  type ApiPagination,
} from "@/shared/lib/api-client";

export type MyCampaignStatus =
  | "draft"
  | "pending_verification"
  | "under_review"
  | "revision_needed"
  | "rejected"
  | "active"
  | "completed"
  | "deactivated"
  | "paused"
  | "archived";

export interface MyCampaign {
  id: number;
  title: string;
  description: string;
  status: string;
  donation_type: string;
  category_id: number;
  category_name: string;
  target_amount: number;
  collected_amount: number;
  start_date: string;
  end_date: string;
  poster_url: string | null;
  purpose?: string;
  beneficiaries?: string;
  fund_usage_plan?: string;
  created_at: string;
  updated_at: string;
}

export interface MyCampaignListResult {
  items: MyCampaign[];
  pagination: ApiPagination;
  fromFallback: boolean;
}

export interface MyCampaignInput {
  category_id: number;
  title: string;
  description: string;
  donation_type: string;
  target_amount: number;
  start_date: string;
  end_date: string;
  purpose?: string;
  beneficiaries?: string;
  fund_usage_plan?: string;
}

const FALLBACK_PAGINATION: ApiPagination = {
  current_page: 1,
  per_page: 10,
  total: 0,
  last_page: 1,
};

function authOptions() {
  return { token: getAuthToken() ?? undefined };
}

function text(value: unknown, fallback = ""): string {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function number(value: unknown, fallback = 0): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function unwrap(payload: unknown): Record<string, unknown> | null {
  if (!payload || typeof payload !== "object") return null;
  const withData = payload as { data?: unknown };
  if (withData.data && typeof withData.data === "object") {
    return withData.data as Record<string, unknown>;
  }
  return payload as Record<string, unknown>;
}

function unwrapList(payload: unknown): {
  rows: Record<string, unknown>[];
  pagination: Partial<ApiPagination> | undefined;
} {
  // Bentuk bisa: array langsung, { data: [...] }, atau { data: { data: [...] , meta } }
  if (Array.isArray(payload)) {
    return {
      rows: payload.filter(
        (row): row is Record<string, unknown> =>
          Boolean(row) && typeof row === "object",
      ),
      pagination: undefined,
    };
  }

  const envelope = payload as
    | { data?: unknown; meta?: { pagination?: Partial<ApiPagination> } }
    | undefined;
  const inner = envelope?.data;

  if (Array.isArray(inner)) {
    return {
      rows: inner.filter(
        (row): row is Record<string, unknown> =>
          Boolean(row) && typeof row === "object",
      ),
      pagination: envelope?.meta?.pagination,
    };
  }

  if (inner && typeof inner === "object") {
    const innerRecord = inner as {
      data?: unknown;
      meta?: { pagination?: Partial<ApiPagination> };
    };
    if (Array.isArray(innerRecord.data)) {
      return {
        rows: innerRecord.data.filter(
          (row): row is Record<string, unknown> =>
            Boolean(row) && typeof row === "object",
        ),
        pagination:
          innerRecord.meta?.pagination ?? envelope?.meta?.pagination,
      };
    }
  }

  return { rows: [], pagination: undefined };
}

function toCampaign(raw: Record<string, unknown>): MyCampaign {
  const category = raw.category as Record<string, unknown> | undefined;

  return {
    id: number(raw.id),
    title: text(raw.title, "Campaign Tanpa Judul"),
    description: text(raw.description),
    status: text(raw.status, "draft"),
    donation_type: text(raw.donation_type, "money"),
    category_id: number(category?.id ?? raw.category_id),
    category_name: text(category?.name, "Tanpa Kategori"),
    target_amount: number(raw.target_amount),
    collected_amount: number(raw.collected_amount),
    start_date: text(raw.start_date),
    end_date: text(raw.end_date),
    poster_url:
      typeof raw.poster_url === "string" && raw.poster_url
        ? raw.poster_url
        : null,
    purpose: text(raw.purpose) || undefined,
    beneficiaries: text(raw.beneficiaries) || undefined,
    fund_usage_plan: text(raw.fund_usage_plan) || undefined,
    created_at: text(raw.created_at),
    updated_at: text(raw.updated_at),
  };
}

function serializeInput(
  input: MyCampaignInput,
): Record<string, unknown> {
  return {
    category_id: input.category_id,
    title: input.title.trim(),
    description: input.description.trim(),
    donation_type: input.donation_type,
    target_amount: input.target_amount,
    start_date: input.start_date,
    end_date: input.end_date,
    ...(input.purpose !== undefined
      ? { purpose: input.purpose.trim() }
      : {}),
    ...(input.beneficiaries !== undefined
      ? { beneficiaries: input.beneficiaries.trim() }
      : {}),
    ...(input.fund_usage_plan !== undefined
      ? { fund_usage_plan: input.fund_usage_plan.trim() }
      : {}),
  };
}

export async function getMyCampaigns(params?: {
  page?: number;
  perPage?: number;
  status?: string;
}): Promise<MyCampaignListResult> {
  const searchParams = new URLSearchParams();
  if (params?.page) searchParams.set("page", String(params.page));
  searchParams.set("per_page", String(params?.perPage ?? 10));
  if (params?.status) searchParams.set("status", params.status);

  try {
    const payload = await apiGet<unknown>(
      `my/campaigns?${searchParams.toString()}`,
      authOptions(),
    );
    const { rows, pagination } = unwrapList(payload);

    return {
      items: rows.map(toCampaign),
      pagination: {
        current_page: number(pagination?.current_page, 1),
        per_page: number(pagination?.per_page, params?.perPage ?? 10),
        total: number(pagination?.total, rows.length),
        last_page: number(pagination?.last_page, 1),
      },
      fromFallback: false,
    };
  } catch {
    return {
      items: [],
      pagination: FALLBACK_PAGINATION,
      fromFallback: true,
    };
  }
}

export async function getMyCampaign(id: number): Promise<MyCampaign> {
  const payload = await apiGet<unknown>(
    `my/campaigns/${id}`,
    authOptions(),
  );
  const data = unwrap(payload);
  if (!data) throw new Error("Data campaign tidak ditemukan.");
  return toCampaign(data);
}

export async function createMyCampaign(
  input: MyCampaignInput,
): Promise<MyCampaign> {
  const payload = await apiPost<unknown>(
    "my/campaigns",
    serializeInput(input),
    authOptions(),
  );
  const data = unwrap(payload);
  if (!data) throw new Error("Respons server tidak valid.");
  return toCampaign(data);
}

export async function updateMyCampaign(
  id: number,
  input: MyCampaignInput,
): Promise<MyCampaign> {
  const payload = await apiPut<unknown>(
    `my/campaigns/${id}`,
    serializeInput(input),
    authOptions(),
  );
  const data = unwrap(payload);
  if (!data) throw new Error("Respons server tidak valid.");
  return toCampaign(data);
}

export async function deleteMyCampaign(id: number): Promise<void> {
  await apiDelete<unknown>(`my/campaigns/${id}`, authOptions());
}

export async function previewMyCampaign(id: number): Promise<MyCampaign> {
  const payload = await apiGet<unknown>(
    `my/campaigns/${id}/preview`,
    authOptions(),
  );
  const data = unwrap(payload);
  if (!data) throw new Error("Preview tidak tersedia.");
  return toCampaign(data);
}

export async function submitMyCampaign(id: number): Promise<MyCampaign> {
  const payload = await apiPost<unknown>(
    `my/campaigns/${id}/submit`,
    {},
    authOptions(),
  );
  const data = unwrap(payload);
  if (!data) return getMyCampaign(id);
  return toCampaign(data);
}

export function myCampaignStatusLabel(status: string): string {
  switch (status) {
    case "draft":
      return "Draf";
    case "pending_verification":
    case "under_review":
    case "pending":
      return "Ditinjau";
    case "revision_needed":
      return "Perlu Perbaikan";
    case "rejected":
      return "Ditolak";
    case "active":
      return "Aktif";
    case "completed":
      return "Selesai";
    case "deactivated":
      return "Dinonaktifkan";
    case "paused":
      return "Dijeda";
    case "archived":
      return "Diarsipkan";
    default:
      return status || "Draf";
  }
}
