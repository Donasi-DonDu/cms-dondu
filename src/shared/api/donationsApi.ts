import { STORAGE_KEYS } from "@/shared/constants/storage";
import {
  ApiError,
  apiFetch,
  apiPost,
  buildUrl,
  getDefaultApiHeaders,
  type ApiResponse,
} from "@/shared/lib/api-client";

export interface MasterItemCategory {
  id: number;
  name: string;
  type: "food" | "goods" | string;
  unit: string;
  icon?: string;
}

export interface CampaignRequirementOption {
  id: number | string;
  itemCategoryId?: number;
  itemName: string;
  specification?: string;
  acceptedConditions?: string[];
  unit?: string;
  targetQuantity?: number;
  collectedQuantity?: number;
  progressPercentage?: number;
  categoryName?: string;
  categoryType?: string;
  categoryIcon?: string;
}

export interface CampaignLocationOption {
  id: string;
  name: string;
  address: string;
  time: string;
  distance: string;
}

export interface CampaignDonationMeta {
  requirements: CampaignRequirementOption[];
  locations: CampaignLocationOption[];
}

export interface CreateMoneyDonationPayload {
  campaignId?: string;
  amount: number;
  paymentMethod: string;
  isAnonymous?: boolean;
  message?: string;
}

export interface CreateMoneyDonationResult {
  id: number | string;
  transactionCode: string;
  paymentCode: string;
  paymentUrl?: string;
  qrCode?: string;
  paymentMethod: string;
  paymentStatus: string;
  amount: number;
  serviceFee: number;
  totalAmount: number;
  expiresAt?: string;
  paidAt?: string;
  fromFallback: boolean;
}

export interface CreateItemDonationPayload {
  campaignId?: string;
  requirementId?: number | string;
  locationId: string;
  categoryId: string;
  categoryLabel: string;
  values: Record<string, string>;
  photoFile?: File | null;
}

export interface CreateItemDonationResult {
  id?: number | string;
  donationCode: string;
  status?: string;
  submittedAt?: string;
  fromFallback: boolean;
}

export interface ItemDonationDetail {
  id: number | string;
  donationCode: string;
  itemName: string;
  unit: string;
  totalQuantity: number;
  condition: string;
  status: string;
  notes?: string;
  createdAt?: string;
  allocation?: {
    id: number | string;
    receiveStatus?: string;
    receivedAt?: string;
    locationName?: string;
  } | null;
}

function getAuthToken(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEYS.token);
  } catch {
    return null;
  }
}

function isNumericId(value?: string): boolean {
  if (!value) return false;
  return /^\d+$/.test(value.trim());
}

function toStringValue(value: unknown, fallback = ""): string {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function unwrapData<T>(payload: ApiResponse<T> | T): T {
  if (payload && typeof payload === "object" && "data" in payload) {
    return (payload as ApiResponse<T>).data;
  }
  return payload as T;
}

export async function fetchMasterItemCategories(
  signal?: AbortSignal,
): Promise<MasterItemCategory[]> {
  const res = await fetch(buildUrl("/master-data"), {
    method: "GET",
    headers: getDefaultApiHeaders(),
    signal,
  });

  if (!res.ok) {
    throw new Error(`Gagal memuat kategori barang (${res.status}).`);
  }

  const response = (await res.json()) as
    | ApiResponse<Record<string, unknown>>
    | Record<string, unknown>;
  const data = unwrapData(response);
  const rawCategories =
    data && typeof data === "object" && Array.isArray(data.item_categories)
      ? data.item_categories
      : [];

  return rawCategories
    .filter((entry): entry is Record<string, unknown> => Boolean(entry && typeof entry === "object"))
    .map((entry, idx) => ({
      id: typeof entry.id === "number" ? entry.id : Number(entry.id) || idx + 1,
      name: toStringValue(entry.name, "Kategori Barang"),
      type: toStringValue(entry.type, "goods"),
      unit: toStringValue(entry.unit, "pcs"),
      icon: toStringValue(entry.icon) || undefined,
    }));
}

export async function fetchCampaignDonationMeta(
  campaignId?: string,
  signal?: AbortSignal,
): Promise<CampaignDonationMeta> {
  if (!isNumericId(campaignId)) {
    throw new Error(
      "ID campaign bukan ID numeric dari API, sehingga kebutuhan barang dan lokasi posko tidak dapat diambil dari server.",
    );
  }

  const res = await fetch(buildUrl(`/campaigns/${campaignId}`), {
    method: "GET",
    headers: getDefaultApiHeaders(),
    signal,
  });

  if (!res.ok) {
    throw new Error(`Gagal memuat detail campaign (${res.status}).`);
  }

  const response = (await res.json()) as
    | ApiResponse<Record<string, unknown>>
    | Record<string, unknown>;
  const data = unwrapData(response);
  if (!data || typeof data !== "object") {
    return { requirements: [], locations: [] };
  }

  const rawRequirements = Array.isArray(data.item_requirements)
    ? data.item_requirements
    : Array.isArray(data.requirements)
      ? data.requirements
      : [];

  const requirements: CampaignRequirementOption[] = rawRequirements
    .filter((entry): entry is Record<string, unknown> => Boolean(entry && typeof entry === "object"))
    .map((entry, idx) => {
      const categoryObj =
        entry.item_category && typeof entry.item_category === "object"
          ? (entry.item_category as Record<string, unknown>)
          : null;
      return {
        id: (entry.id as number | string | undefined) ?? idx + 1,
        itemCategoryId:
          typeof entry.item_category_id === "number"
            ? entry.item_category_id
            : typeof categoryObj?.id === "number"
              ? categoryObj.id
              : undefined,
        itemName: toStringValue(entry.item_name ?? entry.name, "Barang Donasi"),
        specification: toStringValue(entry.specification),
        acceptedConditions: Array.isArray(entry.accepted_conditions)
          ? entry.accepted_conditions.filter((c): c is string => typeof c === "string")
          : undefined,
        unit: toStringValue(entry.unit ?? categoryObj?.unit, "pcs"),
        targetQuantity: typeof entry.target_quantity === "number" ? entry.target_quantity : undefined,
        collectedQuantity:
          typeof entry.collected_quantity === "number" ? entry.collected_quantity : undefined,
        progressPercentage:
          typeof entry.progress_percentage === "number" ? entry.progress_percentage : undefined,
        categoryName: toStringValue(categoryObj?.name ?? entry.category_name),
        categoryType: toStringValue(categoryObj?.type),
        categoryIcon: toStringValue(categoryObj?.icon) || undefined,
      };
    });

  const rawLocations = Array.isArray(data.dropoff_locations)
    ? data.dropoff_locations
    : Array.isArray(data.locations)
      ? data.locations
      : Array.isArray(data.campaign_locations)
        ? data.campaign_locations
        : [];

  const locations: CampaignLocationOption[] = rawLocations
    .filter((entry): entry is Record<string, unknown> => Boolean(entry && typeof entry === "object"))
    .map((entry, idx) => {
      const pivot =
        entry.pivot && typeof entry.pivot === "object"
          ? (entry.pivot as Record<string, unknown>)
          : null;
      return {
        id: String(entry.id ?? pivot?.location_id ?? entry.location_id ?? idx + 1),
        name: toStringValue(entry.name ?? pivot?.name, "Posko Penyerahan"),
        address: toStringValue(entry.address ?? pivot?.address ?? entry.city ?? pivot?.city, "Alamat posko tersedia"),
        time: toStringValue(entry.operational_hours ?? pivot?.operational_hours, "Setiap hari, 08:00 - 17:00"),
        distance: toStringValue(entry.city ?? pivot?.city, "Posko Resmi"),
      };
    });

  return { requirements, locations };
}

function mapMoneyDonationData(
  data: Record<string, unknown> | undefined,
  fallbackMethod: string,
  fallbackAmount: number,
): CreateMoneyDonationResult {
  const amount = typeof data?.amount === "number" ? data.amount : fallbackAmount;
  const serviceFee = typeof data?.service_fee === "number" ? data.service_fee : 0;
  const totalAmount =
    typeof data?.total_amount === "number" ? data.total_amount : amount + serviceFee;

  return {
    id: (data?.id as number | string | undefined) ?? "",
    transactionCode: toStringValue(data?.transaction_code ?? data?.code ?? data?.id),
    paymentCode: toStringValue(
      data?.payment_code ?? data?.va_number ?? data?.virtual_account ?? data?.reference_code,
    ),
    paymentUrl: toStringValue(data?.payment_url) || undefined,
    qrCode:
      toStringValue(data?.payment_qr_code ?? data?.qr_code ?? data?.qris_code) || undefined,
    paymentMethod: toStringValue(data?.payment_method, fallbackMethod),
    paymentStatus: toStringValue(data?.payment_status, "pending"),
    amount,
    serviceFee,
    totalAmount,
    expiresAt: toStringValue(data?.expired_at ?? data?.expires_at) || undefined,
    paidAt: toStringValue(data?.paid_at) || undefined,
    fromFallback: false,
  };
}

const MONEY_DONATION_METHOD_ALIASES: Record<string, string> = {
  va_bri: "briva",
  bri_va: "briva",
  va_bca: "bcava",
  bca_va: "bcava",
  cstore_indomaret: "indomaret",
  klikpay: "bca_klikpay",
  cc: "credit_card",
  card: "credit_card",
};

const MONEY_DONATION_MIN_AMOUNTS: Record<string, number> = {
  bcava: 10_000,
  credit_card: 10_000,
  indomaret: 10_000,
  bca_klikpay: 10_000,
  danamonva: 10_000,
  permatava: 10_000,
  akulaku: 5_000,
};

const ALLOWED_MONEY_DONATION_CHANNELS = new Set([
  "qris",
  "briva",
  "bcava",
  "bniva",
  "mandiriva",
  "permatava",
  "cimbva",
  "danamonva",
  "gopay",
  "shopeepay",
  "ovo",
  "dana",
  "indomaret",
  "alfamart",
  "akulaku",
  "kredivo",
  "bca_klikpay",
  "credit_card",
  ...Object.keys(MONEY_DONATION_METHOD_ALIASES),
]);

export async function createMoneyDonation(
  payload: CreateMoneyDonationPayload,
): Promise<CreateMoneyDonationResult> {
  const token = getAuthToken();
  if (!token) {
    throw new Error("Silakan login terlebih dahulu untuk mengajukan donasi uang.");
  }
  if (!isNumericId(payload.campaignId)) {
    throw new Error(
      "Campaign ini belum memiliki ID numeric dari server sehingga donasi uang tidak dapat dikirim ke API.",
    );
  }

  const normalizedMethod = payload.paymentMethod.trim().toLowerCase();
  if (!ALLOWED_MONEY_DONATION_CHANNELS.has(normalizedMethod)) {
    throw new Error(
      `Metode pembayaran "${payload.paymentMethod}" tidak tersedia.`,
    );
  }

  const canonicalMethod =
    MONEY_DONATION_METHOD_ALIASES[normalizedMethod] ?? normalizedMethod;
  const minAmount = MONEY_DONATION_MIN_AMOUNTS[canonicalMethod] ?? 1_000;

  if (!Number.isInteger(payload.amount) || payload.amount < minAmount) {
    throw new Error(
      `Nominal donasi untuk metode ini minimal Rp ${minAmount.toLocaleString("id-ID")}.`,
    );
  }

  const response = await apiPost<ApiResponse<Record<string, unknown>> | Record<string, unknown>>(
    "/money-donations",
    {
      campaign_id: Number(payload.campaignId),
      amount: payload.amount,
      payment_method: normalizedMethod,
      ...(payload.isAnonymous !== undefined ? { is_anonymous: payload.isAnonymous } : {}),
      ...(payload.message?.trim() ? { message: payload.message.trim() } : {}),
    },
    { token },
  );

  const data = unwrapData(response);
  return mapMoneyDonationData(data, normalizedMethod, payload.amount);
}

export async function fetchMoneyDonationDetail(
  donationId: number | string,
  signal?: AbortSignal,
): Promise<CreateMoneyDonationResult> {
  const token = getAuthToken();
  if (!token) {
    throw new Error("Token autentikasi tidak ditemukan.");
  }

  const res = await apiFetch(
    `/money-donations/${donationId}`,
    {
      method: "GET",
      signal,
    },
    { token },
  );

  if (!res.ok) {
    throw new ApiError(
      `Gagal memeriksa status pembayaran (${res.status}).`,
      res.status,
    );
  }

  const response = (await res.json()) as
    | ApiResponse<Record<string, unknown>>
    | Record<string, unknown>;
  const data = unwrapData(response);
  return mapMoneyDonationData(data, "", 0);
}

async function uploadDonationItemImage(file: File, token: string): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("type", "item_image");

  const response = await apiFetch(
    "/uploads",
    {
      method: "POST",
      body: formData,
    },
    { token },
  );

  if (!response.ok) {
    throw new Error(`Gagal mengunggah foto barang (${response.status}).`);
  }

  const payload = (await response.json().catch(() => null)) as {
    data?: { url?: string | null; path?: string };
    url?: string | null;
    path?: string;
  } | null;

  const path = payload?.data?.path ?? payload?.path ?? payload?.data?.url ?? payload?.url;
  if (!path) {
    throw new Error("Server tidak mengembalikan path foto barang.");
  }
  return path;
}

function mapConditionToApiEnum(rawCondition?: string): "new" | "good_used" | "sealed" {
  const val = (rawCondition ?? "").trim().toLowerCase();
  if (val === "sealed" || val.includes("tersegel")) return "sealed";
  if (val === "good_used" || val.includes("tanpa segel") || val.includes("layak")) {
    return "good_used";
  }
  if (val === "new" || val.includes("baru")) return "new";
  return "new";
}

function formatExpiredAt(rawDate?: string): string | undefined {
  if (!rawDate || !rawDate.trim()) return undefined;
  const trimmed = rawDate.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return `${trimmed}T23:59:59Z`;
  }
  const parsed = Date.parse(trimmed);
  if (Number.isNaN(parsed)) return undefined;
  return new Date(parsed).toISOString();
}

function formatDropoffSchedule(rawDateTime?: string): string | undefined {
  if (!rawDateTime || !rawDateTime.trim()) return undefined;
  // HTML datetime-local produces "YYYY-MM-DDTHH:mm"; API expects "YYYY-MM-DD HH:mm"
  return rawDateTime.trim().replace("T", " ").slice(0, 16);
}

export async function createItemDonation(
  payload: CreateItemDonationPayload,
): Promise<CreateItemDonationResult> {
  const token = getAuthToken();
  if (!token) {
    throw new Error("Silakan login terlebih dahulu untuk mengajukan donasi barang.");
  }

  if (payload.requirementId === undefined || !isNumericId(String(payload.requirementId))) {
    throw new Error(
      "Campaign ini belum memiliki requirement_id dari server sehingga donasi barang tidak dapat dikirim ke API.",
    );
  }

  if (!isNumericId(payload.locationId)) {
    throw new Error("Lokasi penyerahan tidak valid (bukan ID lokasi dari server).");
  }

  let imagePath: string | undefined;
  if (payload.photoFile) {
    imagePath = await uploadDonationItemImage(payload.photoFile, token);
  }

  const parsedQty = Number(String(payload.values.jumlah ?? "1").replace(/[^\d]/g, "")) || 1;
  const condition = mapConditionToApiEnum(payload.values.kemasan);
  const expiredAt = formatExpiredAt(payload.values.kadaluwarsa);
  const dropoffSchedule = formatDropoffSchedule(payload.values.dropoff_schedule);
  const notes =
    payload.values.catatan?.trim() ||
    payload.values.keterangan?.trim() ||
    payload.values.fisik?.trim() ||
    undefined;

  const metadata: Record<string, string> = {};
  if (payload.values.nama?.trim()) metadata.nama = payload.values.nama.trim();
  if (payload.values.merek?.trim()) metadata.merk = payload.values.merek.trim();
  if (payload.values.satuan?.trim()) metadata.satuan = payload.values.satuan.trim();
  if (payload.values.ukuran?.trim()) metadata.ukuran = payload.values.ukuran.trim();
  if (payload.values.gender?.trim()) metadata.gender = payload.values.gender.trim();
  if (payload.values.fisik?.trim()) metadata.kondisi_fisik = payload.values.fisik.trim();

  const response = await apiPost<ApiResponse<Record<string, unknown>> | Record<string, unknown>>(
    "/item-donations",
    {
      requirement_id: Number(payload.requirementId),
      quantity: parsedQty,
      condition,
      ...(imagePath ? { image_path: imagePath } : {}),
      ...(Object.keys(metadata).length > 0 ? { metadata } : {}),
      ...(expiredAt ? { expired_at: expiredAt } : {}),
      ...(notes ? { notes } : {}),
      location_id: Number(payload.locationId),
      ...(dropoffSchedule ? { dropoff_schedule: dropoffSchedule } : {}),
    },
    { token },
  );

  const data = unwrapData(response);
  return {
    id: data?.id as number | string | undefined,
    donationCode: toStringValue(
      data?.donation_code ?? data?.tracking_code ?? data?.code ?? data?.id,
      "",
    ),
    status: toStringValue(data?.status, "scheduled"),
    submittedAt: toStringValue(data?.created_at ?? data?.submitted_at) || undefined,
    fromFallback: false,
  };
}

export async function fetchItemDonationDetail(
  donationId: number | string,
  signal?: AbortSignal,
): Promise<ItemDonationDetail> {
  const token = getAuthToken();
  if (!token) {
    throw new Error("Token autentikasi tidak ditemukan.");
  }

  const res = await apiFetch(
    `/item-donations/${donationId}`,
    {
      method: "GET",
      signal,
    },
    { token },
  );

  if (!res.ok) {
    throw new Error(`Gagal memuat detail donasi barang (${res.status}).`);
  }

  const response = (await res.json()) as
    | ApiResponse<Record<string, unknown>>
    | Record<string, unknown>;
  const data = unwrapData(response);
  const allocationObj =
    data?.allocation && typeof data.allocation === "object"
      ? (data.allocation as Record<string, unknown>)
      : null;
  const locationObj =
    allocationObj?.location && typeof allocationObj.location === "object"
      ? (allocationObj.location as Record<string, unknown>)
      : null;

  return {
    id: (data?.id as number | string | undefined) ?? donationId,
    donationCode: toStringValue(data?.donation_code, String(donationId)),
    itemName: toStringValue(data?.item_name, "Barang Donasi"),
    unit: toStringValue(data?.unit, "pcs"),
    totalQuantity: typeof data?.total_quantity === "number" ? data.total_quantity : 0,
    condition: toStringValue(data?.condition, "new"),
    status: toStringValue(data?.status, "scheduled"),
    notes: toStringValue(data?.notes) || undefined,
    createdAt: toStringValue(data?.created_at) || undefined,
    allocation: allocationObj
      ? {
          id: (allocationObj.id as number | string | undefined) ?? "",
          receiveStatus: toStringValue(allocationObj.receive_status) || undefined,
          receivedAt: toStringValue(allocationObj.received_at) || undefined,
          locationName: toStringValue(locationObj?.name) || undefined,
        }
      : null,
  };
}
