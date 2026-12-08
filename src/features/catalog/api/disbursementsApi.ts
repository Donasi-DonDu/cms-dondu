import {
  apiGet,
  type ApiPagination,
  type ApiResponse,
} from "@/shared/lib/api-client";
import type { DistributionItem } from "@/features/catalog/types";
import { formatRupiah } from "@/shared/utils/format";

export interface DisbursementListResult {
  items: DistributionItem[];
  pagination: ApiPagination;
  fromFallback: boolean;
}

const FALLBACK_PAGINATION: ApiPagination = {
  current_page: 1,
  per_page: 15,
  total: 0,
  last_page: 1,
};

const FALLBACK_IMAGE = "/landing/karhutla.jpg";

function toStringValue(value: unknown, fallback = ""): string {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function formatDate(value: unknown): string {
  if (typeof value !== "string" || !value.trim()) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

/** Jumlah barang dari `items_distributed` (array of { quantity }) bila ada. */
function formatItemSummary(itemsDistributed: unknown): string {
  if (!Array.isArray(itemsDistributed) || itemsDistributed.length === 0) {
    return "Barang disalurkan";
  }

  const total = itemsDistributed.reduce((sum, entry) => {
    if (entry && typeof entry === "object") {
      const quantity = Number((entry as Record<string, unknown>).quantity);
      return Number.isFinite(quantity) ? sum + quantity : sum;
    }
    return sum;
  }, 0);

  return total > 0 ? `${total} barang disalurkan` : "Barang disalurkan";
}

function toDistributionItem(
  raw: Record<string, unknown>,
  index: number,
): DistributionItem {
  const campaign = raw.campaign as Record<string, unknown> | null | undefined;
  const reportType = toStringValue(raw.report_type, "money");
  const amountUsed = Number(raw.amount_used);
  const receiptUrl = toStringValue(raw.receipt_image_url);

  const title =
    toStringValue(raw.title) ||
    toStringValue(campaign?.title, "Laporan Penyaluran DonDu");
  const organizer =
    toStringValue(raw.fundraiser_name) ||
    toStringValue(campaign?.fundraiser_name) ||
    toStringValue(campaign?.title, "DonDu");

  return {
    id: String(raw.id ?? `disbursement-${index + 1}`),
    title,
    organizer,
    excerpt:
      toStringValue(raw.description) ||
      (reportType === "item"
        ? formatItemSummary(raw.items_distributed)
        : "Penyaluran dana tercatat dan dapat dipantau."),
    image: receiptUrl || FALLBACK_IMAGE,
    imageAlt: `Dokumentasi penyaluran: ${title}`,
    amount:
      reportType === "item"
        ? formatItemSummary(raw.items_distributed)
        : Number.isFinite(amountUsed) && amountUsed > 0
          ? formatRupiah(amountUsed)
          : "-",
    date: formatDate(raw.reported_at ?? raw.created_at),
  };
}

/**
 * Mengambil laporan penyaluran publik dari `GET /api/disbursements`
 * (campaign active/completed, berpaginasi). Gagal/tanpa respons →
 * `fromFallback: true` dengan daftar kosong agar pemanggil memakai data lokal.
 */
export async function getDisbursements(params?: {
  page?: number;
  perPage?: number;
}): Promise<DisbursementListResult> {
  const searchParams = new URLSearchParams();
  if (params?.page) searchParams.set("page", String(params.page));
  searchParams.set("per_page", String(params?.perPage ?? 15));

  try {
    const payload = await apiGet<ApiResponse<unknown>>(
      `disbursements?${searchParams.toString()}`,
    );

    const data =
      payload?.data && typeof payload.data === "object"
        ? (payload.data as Record<string, unknown>)
        : null;

    // Respons bisa berupa array langsung atau { data: [...], meta: {...} }.
    const rows = Array.isArray(payload?.data)
      ? payload.data
      : Array.isArray(data?.data)
        ? data.data
        : null;
    if (!rows) {
      return { items: [], pagination: FALLBACK_PAGINATION, fromFallback: true };
    }

    const items = rows
      .filter(
        (row): row is Record<string, unknown> =>
          Boolean(row) && typeof row === "object",
      )
      .map(toDistributionItem);

    const innerMeta = data?.meta as Record<string, unknown> | undefined;
    const pagination = (innerMeta?.pagination ??
      payload?.meta?.pagination) as Partial<ApiPagination> | undefined;

    return {
      items,
      pagination: {
        current_page: Number(pagination?.current_page) || 1,
        per_page: Number(pagination?.per_page) || params?.perPage || 15,
        total: Number(pagination?.total) || items.length,
        last_page: Number(pagination?.last_page) || 1,
      },
      fromFallback: false,
    };
  } catch {
    return { items: [], pagination: FALLBACK_PAGINATION, fromFallback: true };
  }
}
