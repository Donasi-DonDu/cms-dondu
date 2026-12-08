import {
  apiGet,
  getAuthToken,
  type ApiPagination,
  type ApiResponse,
} from "@/shared/lib/api-client";
import type { DonationHistoryEntry } from "@/features/account/data/accountData";
import { formatRupiah } from "@/shared/utils/format";

export interface DonationHistoryParams {
  /** Filter jenis: `money` | `item`. Undefined = semua. */
  type?: "money" | "item";
  search?: string;
  page?: number;
  perPage?: number;
}

export interface DonationHistoryResult {
  items: DonationHistoryEntry[];
  pagination: ApiPagination;
  fromFallback: boolean;
}

/** Label status donasi ke tampilan Indonesia. */
const STATUS_LABELS: Record<string, string> = {
  // Donasi uang
  pending: "Menunggu Pembayaran",
  paid: "Berhasil",
  failed: "Gagal",
  expired: "Kedaluwarsa",
  // Donasi barang
  scheduled: "Terjadwal",
  waiting_delivery: "Menunggu Pengiriman",
  received: "Diterima",
  cancelled: "Dibatalkan",
  in_distribution: "Dalam Penyaluran",
  distributed: "Disalurkan",
};

const TYPE_LABELS: Record<string, DonationHistoryEntry["type"]> = {
  money: "Donasi Uang",
  item: "Donasi Barang",
};

const FALLBACK_PAGINATION: ApiPagination = {
  current_page: 1,
  per_page: 15,
  total: 0,
  last_page: 1,
};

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

function toStringValue(value: unknown, fallback = ""): string {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

/** Ringkasan baris riwayat: rupiah untuk uang, jumlah+metode untuk barang. */
function buildSummary(entry: Record<string, unknown>): string {
  const type = toStringValue(entry.type);

  if (type === "money") {
    const amount = Number(entry.amount);
    return Number.isFinite(amount) && amount > 0 ? formatRupiah(amount) : "-";
  }

  const quantity = Number(entry.amount);
  const method = toStringValue(entry.method, "Barang");
  if (Number.isFinite(quantity) && quantity > 0) {
    return `${method} · ${quantity}`;
  }
  return method;
}

function toEntry(entry: Record<string, unknown>): DonationHistoryEntry | null {
  const type = TYPE_LABELS[toStringValue(entry.type)];
  if (!type) return null;

  const campaign = entry.campaign as Record<string, unknown> | null | undefined;
  const statusKey = toStringValue(entry.status);

  return {
    id: `${toStringValue(entry.type, "donation")}-${String(entry.id ?? Math.random())}`,
    campaignTitle: toStringValue(campaign?.title, "Campaign DonDu"),
    type,
    date: formatDate(entry.paid_at ?? entry.created_at),
    summary: buildSummary(entry),
    status: STATUS_LABELS[statusKey] ?? "Berhasil",
  };
}

/**
 * Mengambil riwayat donasi gabungan uang & barang dari `GET /api/donations/history`.
 * Bila token tidak ada atau request gagal, mengembalikan hasil kosong ber-flag
 * `fromFallback` agar halaman tetap menampilkan keadaan tanpa error.
 */
export async function getDonationHistory(
  params: DonationHistoryParams = {},
): Promise<DonationHistoryResult> {
  const token = getAuthToken();
  const fallback: DonationHistoryResult = {
    items: [],
    pagination: FALLBACK_PAGINATION,
    fromFallback: true,
  };

  if (!token) return fallback;

  const searchParams = new URLSearchParams();
  if (params.type) searchParams.set("type", params.type);
  if (params.search?.trim()) searchParams.set("search", params.search.trim());
  if (params.page) searchParams.set("page", String(params.page));
  searchParams.set("per_page", String(params.perPage ?? 15));

  try {
    const payload = await apiGet<ApiResponse<unknown>>(
      `donations/history?${searchParams.toString()}`,
      { token },
    );

    const data =
      payload?.data && typeof payload.data === "object"
        ? (payload.data as Record<string, unknown>)
        : null;
    const rows = Array.isArray(data?.data) ? data.data : null;
    if (!rows) return fallback;

    const items = rows
      .filter(
        (row): row is Record<string, unknown> =>
          Boolean(row) && typeof row === "object",
      )
      .map(toEntry)
      .filter((entry): entry is DonationHistoryEntry => entry !== null);

    // Paginasi bisa berada di `data.meta.pagination` atau `meta.pagination`
    // tergantung resource — keduanya dibaca.
    const innerMeta = data?.meta as Record<string, unknown> | undefined;
    const pagination = (innerMeta?.pagination ??
      payload?.meta?.pagination) as Partial<ApiPagination> | undefined;

    return {
      items,
      pagination: {
        current_page: Number(pagination?.current_page) || 1,
        per_page: Number(pagination?.per_page) || params.perPage || 15,
        total: Number(pagination?.total) || items.length,
        last_page: Number(pagination?.last_page) || 1,
      },
      fromFallback: false,
    };
  } catch {
    return fallback;
  }
}
