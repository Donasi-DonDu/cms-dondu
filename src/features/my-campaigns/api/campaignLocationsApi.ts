import {
  apiDelete,
  apiGet,
  apiPost,
  apiPut,
} from "@/shared/lib/api-client";

export interface CampaignLocation {
  id: number;
  /** ID posko master bila terkait; null untuk lokasi kustom campaign. */
  location_id: number | null;
  name: string;
  address: string;
  city: string;
  latitude: string;
  longitude: string;
  pic_name: string;
  pic_phone: string;
  operational_hours: string;
  /** Posko master tidak bisa diubah (PUT → 403) dan hanya dilepas dari campaign. */
  is_master: boolean;
}

export interface CustomLocationInput {
  name: string;
  address: string;
  city?: string;
  latitude?: string;
  longitude?: string;
  pic_name: string;
  pic_phone: string;
  operational_hours: string;
}

function unwrapList(payload: unknown): Record<string, unknown>[] {
  if (Array.isArray(payload)) {
    return payload.filter(
      (row): row is Record<string, unknown> =>
        Boolean(row) && typeof row === "object",
    );
  }

  const envelope = payload as { data?: unknown } | undefined;
  if (Array.isArray(envelope?.data)) {
    return envelope.data.filter(
      (row): row is Record<string, unknown> =>
        Boolean(row) && typeof row === "object",
    );
  }
  if (envelope?.data && typeof envelope.data === "object") {
    const inner = envelope.data as { data?: unknown };
    if (Array.isArray(inner.data)) {
      return inner.data.filter(
        (row): row is Record<string, unknown> =>
          Boolean(row) && typeof row === "object",
      );
    }
  }
  return [];
}

function unwrapOne(payload: unknown): Record<string, unknown> | null {
  if (!payload || typeof payload !== "object") return null;
  const withData = payload as { data?: unknown };
  if (withData.data && typeof withData.data === "object") {
    return withData.data as Record<string, unknown>;
  }
  return payload as Record<string, unknown>;
}

function str(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function toLocation(raw: Record<string, unknown>): CampaignLocation {
  // Pivot campaign_locations membawa data posko; deteksi master via
  // keberadaan `location_id` / flag `is_master` dari server.
  const nested = raw.location as Record<string, unknown> | undefined;
  const source =
    nested && typeof nested === "object"
      ? { ...raw, ...nested, location_id: nested.id ?? raw.location_id }
      : raw;

  const locationId =
    source.location_id == null ? null : Number(source.location_id) || null;

  return {
    id: Number(source.id) || 0,
    location_id: locationId,
    name: str(source.name),
    address: str(source.address),
    city: str(source.city),
    latitude: str(source.latitude),
    longitude: str(source.longitude),
    pic_name: str(source.pic_name),
    pic_phone: str(source.pic_phone),
    operational_hours: str(source.operational_hours),
    is_master:
      source.is_master === true ||
      (locationId !== null && Number(source.id) === locationId) ||
      locationId !== null,
  };
}

function serializeCustom(input: CustomLocationInput): Record<string, unknown> {
  return {
    name: input.name.trim(),
    address: input.address.trim(),
    ...(input.city ? { city: input.city.trim() } : {}),
    ...(input.latitude ? { latitude: input.latitude.trim() } : {}),
    ...(input.longitude ? { longitude: input.longitude.trim() } : {}),
    pic_name: input.pic_name.trim(),
    pic_phone: input.pic_phone.trim(),
    operational_hours: input.operational_hours.trim(),
  };
}

/** Daftar lokasi penyerahan barang campaign — `GET /api/my-campaigns/{campaign}/locations`. */
export async function getCampaignLocations(
  campaignId: number,
): Promise<CampaignLocation[]> {
  const payload = await apiGet<unknown>(
    `my-campaigns/${campaignId}/locations`,
  );
  return unwrapList(payload).map(toLocation);
}

/** Tambah posko master ke campaign — `POST /api/my-campaigns/{campaign}/locations` `{ location_id }`. */
export async function addMasterLocation(
  campaignId: number,
  locationId: number,
): Promise<CampaignLocation> {
  const payload = await apiPost<unknown>(
    `my-campaigns/${campaignId}/locations`,
    { location_id: locationId },
  );
  const data = unwrapOne(payload);
  if (!data) throw new Error("Respons server tidak valid.");
  return toLocation(data);
}

/** Tambah lokasi kustom campaign — `POST /api/my-campaigns/{campaign}/locations`. */
export async function addCustomLocation(
  campaignId: number,
  input: CustomLocationInput,
): Promise<CampaignLocation> {
  const payload = await apiPost<unknown>(
    `my-campaigns/${campaignId}/locations`,
    serializeCustom(input),
  );
  const data = unwrapOne(payload);
  if (!data) throw new Error("Respons server tidak valid.");
  return toLocation(data);
}

/**
 * Ubah lokasi campaign — `PUT /api/my-campaigns/{campaign}/locations/{location}`.
 * Posko master menghasilkan `403` (diteruskan sebagai ApiError).
 */
export async function updateCampaignLocation(
  campaignId: number,
  locationRowId: number,
  input: CustomLocationInput,
): Promise<CampaignLocation> {
  const payload = await apiPut<unknown>(
    `my-campaigns/${campaignId}/locations/${locationRowId}`,
    serializeCustom(input),
  );
  const data = unwrapOne(payload);
  if (!data) throw new Error("Respons server tidak valid.");
  return toLocation(data);
}

/**
 * Hapus lokasi — `DELETE /api/my-campaigns/{campaign}/locations/{location}`.
 * Posko master hanya melepas relasi; lokasi kustom ikut terhapus.
 */
export async function deleteCampaignLocation(
  campaignId: number,
  locationRowId: number,
): Promise<void> {
  await apiDelete<unknown>(
    `my-campaigns/${campaignId}/locations/${locationRowId}`,
  );
}
