import { apiGet, apiPut, type ApiResponse } from "@/shared/lib/api-client";
import type { NotificationItem } from "@/features/notifications/data/notifications";

type RawRecord = Record<string, unknown>;

export interface NotificationListParams {
  page?: number;
  per_page?: number;
}

export interface NotificationListResult {
  items: NotificationItem[];
  unreadCount: number;
  pagination?: {
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
  };
}

function asRecord(value: unknown): RawRecord | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as RawRecord;
}

function asRecordArray(value: unknown): RawRecord[] | null {
  if (!Array.isArray(value)) return null;
  return value.filter((item): item is RawRecord => !!asRecord(item));
}

function firstString(...values: unknown[]): string | null {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return null;
}

function firstNumber(...values: unknown[]): number | null {
  for (const value of values) {
    if (typeof value === "number" && Number.isFinite(value)) return value;
    if (typeof value === "string" && value.trim() && Number.isFinite(Number(value))) {
      return Number(value);
    }
  }
  return null;
}

function readId(raw: RawRecord): string | number | null {
  const value = raw.id ?? raw.notification_id ?? raw.uuid;

  if (typeof value === "number" && Number.isFinite(value)) return value;

  if (typeof value === "string" && value.trim()) return value.trim();

  return null;
}

function toTimestamp(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value < 1e12 ? value * 1000 : value;
  }

  if (typeof value === "string") {
    const parsed = Date.parse(value);
    if (!Number.isNaN(parsed)) return parsed;
  }

  return null;
}

function formatRelativeTime(value: unknown): string {
  const timestamp = toTimestamp(value);
  if (timestamp === null) return "";

  const diff = Date.now() - timestamp;

  if (diff < 0) {
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(timestamp));
  }

  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return "Baru saja";
  if (minutes < 60) return `${minutes} menit lalu`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} jam lalu`;

  const days = Math.floor(hours / 24);
  if (days === 1) return "Kemarin";
  if (days < 7) return `${days} hari lalu`;

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(timestamp));
}

function toNotificationItem(raw: RawRecord): NotificationItem | null {
  const id = readId(raw);
  if (id === null) return null;

  const nested = asRecord(raw.data);

  const description: string =
    firstString(
      raw.message,
      raw.body,
      raw.text,
      nested?.message,
      nested?.description,
      nested?.body,
      typeof raw.data === "string" ? raw.data : null,
    ) ?? "";

  const title: string =
    firstString(raw.title, raw.subject, nested?.title) ??
    (description || "Notifikasi");

  let read: boolean;
  if (typeof raw.is_read === "boolean") {
    read = raw.is_read;
  } else if (typeof raw.read === "boolean") {
    read = raw.read;
  } else if (typeof raw.is_read === "number") {
    read = raw.is_read === 1;
  } else if ("read_at" in raw) {
    read = raw.read_at !== null && raw.read_at !== undefined && raw.read_at !== "";
  } else {
    read = false;
  }

  const createdAt = firstString(raw.created_at, raw.sent_at) ?? undefined;
  const time =
    firstString(raw.time, raw.relative_time) ??
    formatRelativeTime(createdAt ?? raw.created_at ?? raw.sent_at);

  return {
    id,
    title,
    description: title === description ? "" : description,
    time,
    read,
    userId: firstNumber(raw.user_id),
    targetRole: firstString(raw.target_role),
    createdAt,
    readAt: firstString(raw.read_at),
  };
}

function extractRawList(payload: ApiResponse<unknown>): RawRecord[] {
  const direct = asRecordArray(payload.data);
  if (direct) return direct;

  const data = asRecord(payload.data);
  if (data) {
    return (
      asRecordArray(data.notifications) ??
      asRecordArray(data.data) ??
      asRecordArray(data.items) ??
      []
    );
  }

  return [];
}

function extractUnreadCount(
  payload: ApiResponse<unknown>,
  items: NotificationItem[],
): number {
  const data = asRecord(payload.data);
  const fromServer = firstNumber(data?.unread_count);
  if (fromServer !== null) return fromServer;

  return items.filter((item) => !item.read).length;
}

const NOTIFICATIONS_CACHE_TTL_MS = 15_000;

interface NotificationLoadOptions {
  force?: boolean;
}

interface NotificationsCacheEntry {
  result: NotificationListResult;
  timestamp: number;
}

const notificationsCache = new Map<string, NotificationsCacheEntry>();

export function invalidateNotificationsCache(): void {
  notificationsCache.clear();
}

function notificationsCacheKey(
  token: string,
  params?: NotificationListParams,
): string {
  return `${token}::${params?.page ?? ""}::${params?.per_page ?? ""}`;
}

export async function getNotifications(
  token: string,
  params?: NotificationListParams,
  options?: NotificationLoadOptions,
): Promise<NotificationListResult> {
  const key = notificationsCacheKey(token, params);
  const cached = notificationsCache.get(key);
  if (
    cached &&
    !options?.force &&
    Date.now() - cached.timestamp < NOTIFICATIONS_CACHE_TTL_MS
  ) {
    return cached.result;
  }

  const searchParams = new URLSearchParams();
  if (params?.page) searchParams.set("page", String(params.page));
  if (params?.per_page) searchParams.set("per_page", String(params.per_page));

  const path = searchParams.toString()
    ? `notifications?${searchParams.toString()}`
    : "notifications";

  const payload = await apiGet<ApiResponse<unknown>>(path, { token });

  const items =
    extractRawList(payload)
      .map(toNotificationItem)
      .filter((item): item is NotificationItem => item !== null);

  const data = asRecord(payload.data);
  const paginationRaw = data?.pagination;
  const pagination = paginationRaw && typeof paginationRaw === "object"
    ? {
       current_page: Number((paginationRaw as Record<string, unknown>).current_page) || 1,
       per_page: Number((paginationRaw as Record<string, unknown>).per_page) || 0,
       total: Number((paginationRaw as Record<string, unknown>).total) || 0,
       last_page: Number((paginationRaw as Record<string, unknown>).last_page) || 1,
     }
    : undefined;

  const result: NotificationListResult = {
    items,
    unreadCount: extractUnreadCount(payload, items),
    ...(pagination !== undefined && { pagination }),
  };

  notificationsCache.set(key, { result, timestamp: Date.now() });

  return result;
}

export function markNotificationRead(
  id: NotificationItem["id"],
  token: string,
): Promise<ApiResponse<unknown>> {
  return apiPut<ApiResponse<unknown>>(`notifications/${id}/read`, {}, { token });
}