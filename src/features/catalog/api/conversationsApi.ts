import {
  apiDelete,
  apiPost,
  apiPut,
  buildUrl,
  getAuthToken,
  type ApiResponse,
} from "@/shared/lib/api-client";

export type ConversationFilter = "all" | "unread" | "favorite";

export interface ConversationMessage {
  id: number | string;
  senderId?: number;
  senderName: string;
  content: string;
  isMine: boolean;
  readAt: string | null;
  createdAt: string;
}

export interface ConversationItem {
  id: string;
  campaignId?: number;
  campaignName: string;
  campaignPosterUrl?: string | null;
  participantName: string;
  participantAvatar?: string | null;
  isFundraiser: boolean;
  initials: string;
  lastMessage: string;
  lastMessageAt: string;
  unreadCount: number;
  isFavorite: boolean;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "DN";
  return parts
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

function requireToken(): string {
  const token = getAuthToken();
  if (!token) {
    throw new Error("Silakan login terlebih dahulu untuk mengakses pesan.");
  }
  return token;
}

function unwrapData<T>(payload: ApiResponse<T> | T): T {
  if (payload && typeof payload === "object" && "data" in payload) {
    return (payload as ApiResponse<T>).data;
  }
  return payload as T;
}

function toStringValue(value: unknown, fallback = ""): string {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function mapConversation(raw: Record<string, unknown>): ConversationItem {
  const campaign =
    raw.campaign && typeof raw.campaign === "object"
      ? (raw.campaign as Record<string, unknown>)
      : null;
  const participant =
    raw.participant && typeof raw.participant === "object"
      ? (raw.participant as Record<string, unknown>)
      : null;
  const lastMsg =
    raw.last_message && typeof raw.last_message === "object"
      ? (raw.last_message as Record<string, unknown>)
      : null;

  const participantName = toStringValue(participant?.name, "Penggalang Donasi");
  const campaignName = toStringValue(campaign?.title, "Campaign DonDu");

  return {
    id: String(raw.id ?? ""),
    campaignId: typeof campaign?.id === "number" ? campaign.id : undefined,
    campaignName,
    campaignPosterUrl: toStringValue(campaign?.poster_url) || null,
    participantName,
    participantAvatar: toStringValue(participant?.avatar) || null,
    isFundraiser: Boolean(participant?.is_fundraiser),
    initials: getInitials(participantName),
    lastMessage: toStringValue(lastMsg?.content, "Belum ada pesan"),
    lastMessageAt: toStringValue(raw.last_message_at ?? lastMsg?.created_at),
    unreadCount: typeof raw.unread_count === "number" ? raw.unread_count : 0,
    isFavorite: Boolean(raw.is_favorite),
  };
}

function mapMessage(raw: Record<string, unknown>): ConversationMessage {
  return {
    id: (raw.id as number | string | undefined) ?? `${Date.now()}-${Math.random()}`,
    senderId: typeof raw.sender_id === "number" ? raw.sender_id : undefined,
    senderName: toStringValue(raw.sender_name, "Pengguna"),
    content: toStringValue(raw.content),
    isMine: Boolean(raw.is_mine),
    readAt: toStringValue(raw.read_at) || null,
    createdAt: toStringValue(raw.created_at),
  };
}

/** `GET /api/conversations?filter=all|unread|favorite&per_page=15` */
export async function getConversations(
  filter: ConversationFilter = "all",
  perPage = 30,
  signal?: AbortSignal,
): Promise<ConversationItem[]> {
  const token = requireToken();
  const params = new URLSearchParams({
    filter,
    per_page: String(perPage),
  });

  const res = await fetch(buildUrl(`conversations?${params.toString()}`), {
    method: "GET",
    headers: {
      Accept: "application/json",
      "ngrok-skip-browser-warning": "true",
      Authorization: `Bearer ${token}`,
    },
    signal,
  });

  if (!res.ok) {
    throw new Error(`Gagal memuat daftar percakapan (${res.status}).`);
  }

  const payload = (await res.json()) as ApiResponse<unknown>;
  const outer = unwrapData(payload);
  const rows = Array.isArray(outer)
    ? outer
    : outer &&
        typeof outer === "object" &&
        Array.isArray((outer as { data?: unknown[] }).data)
      ? (outer as { data: unknown[] }).data
      : [];

  return rows
    .filter((entry): entry is Record<string, unknown> => Boolean(entry && typeof entry === "object"))
    .map(mapConversation);
}

/** `POST /api/campaigns/{campaignId}/conversations` */
export async function startCampaignConversation(
  campaignId: number | string,
): Promise<ConversationItem> {
  const token = requireToken();
  const response = await apiPost<ApiResponse<Record<string, unknown>> | Record<string, unknown>>(
    `campaigns/${campaignId}/conversations`,
    {},
    { token },
  );
  const data = unwrapData(response);
  return mapConversation(data ?? {});
}

/** `GET /api/conversations/{id}/messages?per_page=30` */
export async function getConversationMessages(
  conversationId: number | string,
  perPage = 50,
  signal?: AbortSignal,
): Promise<ConversationMessage[]> {
  const token = requireToken();
  const params = new URLSearchParams({ per_page: String(perPage) });

  const res = await fetch(
    buildUrl(`conversations/${conversationId}/messages?${params.toString()}`),
    {
      method: "GET",
      headers: {
        Accept: "application/json",
        "ngrok-skip-browser-warning": "true",
        Authorization: `Bearer ${token}`,
      },
      signal,
    },
  );

  if (!res.ok) {
    throw new Error(`Gagal memuat riwayat pesan (${res.status}).`);
  }

  const payload = (await res.json()) as ApiResponse<unknown>;
  const outer = unwrapData(payload);
  const rows = Array.isArray(outer)
    ? outer
    : outer &&
        typeof outer === "object" &&
        Array.isArray((outer as { data?: unknown[] }).data)
      ? (outer as { data: unknown[] }).data
      : [];

  return rows
    .filter((entry): entry is Record<string, unknown> => Boolean(entry && typeof entry === "object"))
    .map(mapMessage);
}

/** `POST /api/conversations/{id}/messages` */
export async function sendConversationMessage(
  conversationId: number | string,
  content: string,
): Promise<ConversationMessage> {
  const token = requireToken();
  const response = await apiPost<ApiResponse<Record<string, unknown>> | Record<string, unknown>>(
    `conversations/${conversationId}/messages`,
    { content },
    { token },
  );
  const data = unwrapData(response);
  return mapMessage(data ?? {});
}

/** `PUT /api/conversations/{id}/read` */
export async function markConversationRead(
  conversationId: number | string,
): Promise<void> {
  const token = requireToken();
  await apiPut<ApiResponse<null>>(`conversations/${conversationId}/read`, {}, { token });
}

/** `PUT /api/conversations/{id}/favorite` */
export async function toggleConversationFavorite(
  conversationId: number | string,
  favorite: boolean,
): Promise<void> {
  const token = requireToken();
  await apiPut<ApiResponse<null>>(
    `conversations/${conversationId}/favorite`,
    { favorite },
    { token },
  );
}

/** `DELETE /api/conversations/{id}` */
export async function deleteConversation(
  conversationId: number | string,
): Promise<void> {
  const token = requireToken();
  await apiDelete<ApiResponse<null>>(`conversations/${conversationId}`, { token });
}
