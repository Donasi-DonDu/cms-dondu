import {
  ApiError,
  apiGet,
  apiPut,
  getAuthToken,
  type ApiResponse,
} from "@/shared/lib/api-client";

/** 10 preferensi notifikasi sesuai `GET /api/profile/notification-preferences`. */
export interface NotificationPreferences {
  fundraiser_status_changes: boolean;
  fundraiser_revision_requests: boolean;
  fundraiser_reminders: boolean;
  money_donation_status: boolean;
  item_donation_status: boolean;
  campaign_updates: boolean;
  saved_campaign_reminders: boolean;
  login_activity: boolean;
  account_data_changes: boolean;
  bank_account_changes: boolean;
}

export const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferences = {
  fundraiser_status_changes: true,
  fundraiser_revision_requests: true,
  fundraiser_reminders: true,
  money_donation_status: true,
  item_donation_status: true,
  campaign_updates: true,
  saved_campaign_reminders: true,
  login_activity: true,
  account_data_changes: true,
  bank_account_changes: true,
};

function normalize(raw: unknown): NotificationPreferences {
  const source =
    raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const result = { ...DEFAULT_NOTIFICATION_PREFERENCES };

  for (const key of Object.keys(result) as (keyof NotificationPreferences)[]) {
    if (typeof source[key] === "boolean") {
      result[key] = source[key] as boolean;
    }
  }

  return result;
}

/**
 * Mengambil preferensi notifikasi pengguna.
 * Melempar ApiError saat tanpa token/server terjangkau agar pemanggil memakai
 * default lokal.
 */
export async function getNotificationPreferences(): Promise<NotificationPreferences> {
  const token = getAuthToken();
  if (!token) throw new ApiError("Belum masuk.", 401);

  const payload = await apiGet<ApiResponse<unknown>>(
    "profile/notification-preferences",
    { token },
  );
  return normalize(payload?.data);
}

/**
 * Memperbarui preferensi (partial merge — hanya kirim yang berubah).
 * Mengembalikan seluruh 10 preferensi terbaru dari server.
 */
export async function updateNotificationPreferences(
  patch: Partial<NotificationPreferences>,
): Promise<NotificationPreferences> {
  const token = getAuthToken();
  if (!token) throw new ApiError("Belum masuk.", 401);

  const payload = await apiPut<ApiResponse<unknown>>(
    "profile/notification-preferences",
    patch,
    { token },
  );
  return normalize(payload?.data);
}
