import { STORAGE_KEYS } from "@/shared/constants/storage";
import { apiPost, buildUrl, type ApiResponse } from "@/shared/lib/api-client";

export interface CampaignRequirementOption {
  id: number | string;
  itemName: string;
  specification?: string;
  unit?: string;
  categoryName?: string;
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
  provider?: string;
}

export interface CreateMoneyDonationResult {
  transactionCode: string;
  paymentCode: string;
  paymentMethod: string;
  amount: number;
  expiresAt?: string;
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
  donationCode: string;
  submittedAt?: string;
  fromFallback: boolean;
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

/**
 * Mengambil kebutuhan barang (`item_requirements`) dan lokasi penyerahan (`locations`)
 * dari endpoint publik `GET /api/campaigns/{id}`.
 */
export async function fetchCampaignDonationMeta(
  campaignId?: string,
  signal?: AbortSignal,
): Promise<CampaignDonationMeta> {
  if (!isNumericId(campaignId)) {
    return { requirements: [], locations: [] };
  }

  try {
    const res = await fetch(buildUrl(`/campaigns/${campaignId}`), {
      method: "GET",
      headers: {
        Accept: "application/json",
        "ngrok-skip-browser-warning": "true",
      },
      signal,
    });
    if (!res.ok) {
      return { requirements: [], locations: [] };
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
          itemName: toStringValue(entry.item_name ?? entry.name, "Barang Donasi"),
          specification: toStringValue(entry.specification),
          unit: toStringValue(entry.unit, "pcs"),
          categoryName: toStringValue(categoryObj?.name ?? entry.category_name),
        };
      });

    const rawLocations = Array.isArray(data.locations)
      ? data.locations
      : Array.isArray(data.campaign_locations)
        ? data.campaign_locations
        : [];

    const locations: CampaignLocationOption[] = rawLocations
      .filter((entry): entry is Record<string, unknown> => Boolean(entry && typeof entry === "object"))
      .map((entry, idx) => ({
        id: String(entry.id ?? entry.location_id ?? idx + 1),
        name: toStringValue(entry.name, "Posko Penyerahan"),
        address: toStringValue(entry.address ?? entry.city, "Alamat posko tersedia"),
        time: toStringValue(entry.operational_hours, "Setiap hari, 08:00 - 17:00"),
        distance: toStringValue(entry.city, "Posko Resmi"),
      }));

    return { requirements, locations };
  } catch {
    return { requirements: [], locations: [] };
  }
}

/**
 * Mengirim transaksi donasi uang ke `POST /api/money-donations`.
 * Menggunakan fallback lokal bila offline atau ID campaign merupakan data demo lokal.
 */
export async function createMoneyDonation(
  payload: CreateMoneyDonationPayload,
): Promise<CreateMoneyDonationResult> {
  const token = getAuthToken();
  const normalizedMethod = payload.paymentMethod.trim().toLowerCase();
  const fallbackCode = `8808${String(Math.floor(1000000000 + Math.random() * 9000000000))}`;

  if (!token || !isNumericId(payload.campaignId)) {
    return {
      transactionCode: `TRX-${Math.floor(100000 + Math.random() * 900000)}`,
      paymentCode: fallbackCode,
      paymentMethod: normalizedMethod,
      amount: payload.amount,
      fromFallback: true,
    };
  }

  try {
    const response = await apiPost<ApiResponse<Record<string, unknown>> | Record<string, unknown>>(
      "/money-donations",
      {
        campaign_id: Number(payload.campaignId),
        amount: payload.amount,
        payment_method: normalizedMethod,
        ...(payload.provider ? { payment_channel: payload.provider } : {}),
      },
      { token },
    );

    const data = unwrapData(response);
    return {
      transactionCode: toStringValue(
        data?.transaction_code ?? data?.code ?? data?.id,
        `TRX-${Math.floor(100000 + Math.random() * 900000)}`,
      ),
      paymentCode: toStringValue(
        data?.va_number ?? data?.payment_code ?? data?.virtual_account ?? data?.reference_code,
        fallbackCode,
      ),
      paymentMethod: toStringValue(data?.payment_method, normalizedMethod),
      amount: typeof data?.amount === "number" ? data.amount : payload.amount,
      expiresAt: toStringValue(data?.expires_at) || undefined,
      fromFallback: false,
    };
  } catch (error) {
    // Jika error berasal dari validasi server (422) atau auth (401), teruskan pesan error.
    if (error instanceof Error && /\((401|403|422)\)/.test(error.message)) {
      throw error;
    }

    return {
      transactionCode: `TRX-${Math.floor(100000 + Math.random() * 900000)}`,
      paymentCode: fallbackCode,
      paymentMethod: normalizedMethod,
      amount: payload.amount,
      fromFallback: true,
    };
  }
}

async function uploadDonationItemImage(file: File, token: string): Promise<string | undefined> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("type", "item_image");

  const response = await fetch(buildUrl("/uploads"), {
    method: "POST",
    headers: {
      Accept: "application/json",
      "ngrok-skip-browser-warning": "true",
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  if (!response.ok) return undefined;

  const payload = (await response.json().catch(() => null)) as {
    data?: { url?: string | null; path?: string };
    url?: string | null;
    path?: string;
  } | null;

  return (
    payload?.data?.url ??
    payload?.url ??
    payload?.data?.path ??
    payload?.path ??
    undefined
  );
}

/**
 * Mengunggah foto barang (jika ada) via `POST /api/uploads` (`type=item_image`)
 * lalu mengirim detail donasi barang ke `POST /api/item-donations`.
 */
export async function createItemDonation(
  payload: CreateItemDonationPayload,
): Promise<CreateItemDonationResult> {
  const token = getAuthToken();
  const fallbackCode = `DND-26-${Math.floor(100000 + Math.random() * 900000)}`;

  if (!token || !isNumericId(payload.campaignId)) {
    return {
      donationCode: fallbackCode,
      fromFallback: true,
    };
  }

  let imageUrl: string | undefined;
  if (payload.photoFile) {
    try {
      imageUrl = await uploadDonationItemImage(payload.photoFile, token);
    } catch {
      // Lanjutkan pengajuan tanpa gambar bila upload gagal.
    }
  }

  const parsedQty = Number(String(payload.values.jumlah ?? "1").replace(/[^\d]/g, "")) || 1;
  const parsedLocationId = isNumericId(payload.locationId)
    ? Number(payload.locationId)
    : payload.locationId;
  const parsedRequirementId =
    payload.requirementId !== undefined && isNumericId(String(payload.requirementId))
      ? Number(payload.requirementId)
      : payload.requirementId;

  try {
    const response = await apiPost<ApiResponse<Record<string, unknown>> | Record<string, unknown>>(
      "/item-donations",
      {
        campaign_id: Number(payload.campaignId),
        ...(parsedRequirementId !== undefined ? { requirement_id: parsedRequirementId } : {}),
        location_id: parsedLocationId,
        category: payload.categoryId,
        category_label: payload.categoryLabel,
        item_name: payload.values.nama?.trim() || payload.categoryLabel,
        quantity: parsedQty,
        unit: payload.values.satuan?.trim() || "pcs",
        condition: payload.values.kondisi?.trim() || "Layak pakai",
        notes: payload.values.catatan?.trim() || undefined,
        ...(imageUrl ? { image_url: imageUrl } : {}),
        details: payload.values,
      },
      { token },
    );

    const data = unwrapData(response);
    return {
      donationCode: toStringValue(
        data?.donation_code ?? data?.tracking_code ?? data?.code ?? data?.id,
        fallbackCode,
      ),
      submittedAt: toStringValue(data?.created_at ?? data?.submitted_at) || undefined,
      fromFallback: false,
    };
  } catch (error) {
    if (error instanceof Error && /\((401|403|422)\)/.test(error.message)) {
      throw error;
    }

    return {
      donationCode: fallbackCode,
      fromFallback: true,
    };
  }
}
