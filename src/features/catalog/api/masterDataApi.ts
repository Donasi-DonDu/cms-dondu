import { apiGet, type ApiResponse } from "@/shared/lib/api-client";

export interface MasterCampaignCategory {
  id: number;
  name: string;
  slug: string;
  icon: string;
}

export interface MasterItemCategory {
  id: number;
  name: string;
  type: string;
  unit: string;
  icon: string;
}

export interface MasterLocation {
  id: number;
  name: string;
  address: string;
  city: string;
  latitude: number | null;
  longitude: number | null;
  pic_name: string | null;
  pic_phone: string | null;
  operational_hours: string | null;
  is_active: boolean;
}

export interface MasterData {
  campaign_categories: MasterCampaignCategory[];
  item_categories: MasterItemCategory[];
  locations: MasterLocation[];
  cities: string[];
}

const EMPTY_MASTER_DATA: MasterData = {
  campaign_categories: [],
  item_categories: [],
  locations: [],
  cities: [],
};

function asRecordArray(value: unknown): Record<string, unknown>[] {
  return Array.isArray(value)
    ? value.filter(
        (entry): entry is Record<string, unknown> =>
          Boolean(entry) && typeof entry === "object",
      )
    : [];
}

function normalizeMasterData(payload: unknown): MasterData {
  const data =
    payload && typeof payload === "object"
      ? (payload as Record<string, unknown>)
      : null;
  if (!data) return EMPTY_MASTER_DATA;

  return {
    campaign_categories: asRecordArray(data.campaign_categories).map(
      (entry) => ({
        id: Number(entry.id) || 0,
        name: String(entry.name ?? ""),
        slug: String(entry.slug ?? ""),
        icon: String(entry.icon ?? ""),
      }),
    ),
    item_categories: asRecordArray(data.item_categories).map((entry) => ({
      id: Number(entry.id) || 0,
      name: String(entry.name ?? ""),
      type: String(entry.type ?? "goods"),
      unit: String(entry.unit ?? "pcs"),
      icon: String(entry.icon ?? ""),
    })),
    locations: asRecordArray(data.locations)
      .filter((entry) => entry.is_active !== false)
      .map((entry) => ({
        id: Number(entry.id) || 0,
        name: String(entry.name ?? ""),
        address: String(entry.address ?? ""),
        city: String(entry.city ?? ""),
        latitude: typeof entry.latitude === "number" ? entry.latitude : null,
        longitude:
          typeof entry.longitude === "number" ? entry.longitude : null,
        pic_name: entry.pic_name == null ? null : String(entry.pic_name),
        pic_phone: entry.pic_phone == null ? null : String(entry.pic_phone),
        operational_hours:
          entry.operational_hours == null
            ? null
            : String(entry.operational_hours),
        is_active: entry.is_active !== false,
      })),
    cities: Array.isArray(data.cities)
      ? data.cities
          .filter((city): city is string => typeof city === "string")
          .filter((city) => city.trim().length > 0)
      : [],
  };
}

/** Promise berjalan dibagikan agar satu sesi hanya memanggil `GET /master-data` sekali. */
let inflight: Promise<MasterData> | null = null;

/**
 * Mengambil data master (kategori campaign, kategori barang, posko aktif, kota)
 * dari `GET /api/master-data`. Gagal/401/404 mengembalikan data kosong agar
 * pemanggil bisa jatuh ke fallback lokal.
 */
export async function getMasterData(): Promise<MasterData> {
  if (!inflight) {
    inflight = apiGet<ApiResponse<unknown>>("master-data")
      .then((payload) => normalizeMasterData(payload?.data))
      .catch(() => {
        inflight = null;
        return EMPTY_MASTER_DATA;
      });
  }

  return inflight;
}
