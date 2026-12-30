import type { ApiPagination } from '@/shared/lib/api-client'

import {
  adminGet,
  adminPost,
  asRecord,
  asText,
  buildQuery,
  extractList,
  normalizePagination,
  type AdminPaginationQuery,
  type AdminRecord,
} from './adminShared'

export interface AdminNotificationRow {
  id: string
  title: string
  message: string
  targetRole: string | null
  userId: string | null
  userName: string | null
  userEmail: string | null
  readAt: string | null
  createdAt: string | null
  raw: AdminRecord
}

export interface AdminNotificationListQuery extends AdminPaginationQuery {
  search?: string
}

export interface AdminNotificationListResult {
  items: AdminNotificationRow[]
  pagination: ApiPagination
}

export interface SendNotificationInput {
  targetType: 'role' | 'user'
  targetRole?: string
  userId?: string
  title: string
  message: string
}

function normalizeNotification(raw: unknown): AdminNotificationRow | null {
  if (!asRecord(raw)) return null
  const entry = asRecord(raw) as AdminRecord
  const id = asText(entry.id, entry.notification_id)
  if (!id) return null
  const user = asRecord(entry.user) ?? {}

  return {
    id,
    title: asText(entry.title, entry.subject) ?? '-',
    message: asText(entry.message, entry.body, entry.content) ?? '-',
    targetRole: asText(entry.target_role, entry.role),
    userId: asText(entry.user_id, user.id),
    userName: asText(user.name, entry.user_name, entry.recipient_name),
    userEmail: asText(user.email, entry.user_email, entry.recipient_email),
    readAt: asText(entry.read_at),
    createdAt: asText(entry.created_at, entry.sent_at),
    raw: entry,
  }
}

export async function listAdminNotifications(
  query: AdminNotificationListQuery,
): Promise<AdminNotificationListResult> {
  const search = buildQuery({
    search: query.search,
    page: query.page,
    per_page: query.perPage,
  })
  const payload = await adminGet<unknown>(`admin/notifications${search}`)
  const { items } = extractList(payload, ['notifications'])
  const rows = items
    .map(normalizeNotification)
    .filter((row): row is AdminNotificationRow => row !== null)

  return {
    items: rows,
    pagination: normalizePagination(payload, query, rows.length),
  }
}

export async function sendAdminNotification(input: SendNotificationInput): Promise<void> {
  if (input.targetType === 'role') {
    await adminPost<unknown>('admin/notifications', {
      target_role: input.targetRole,
      title: input.title.trim(),
      message: input.message.trim(),
    })
    return
  }

  const rawId = input.userId?.trim() ?? ''
  const numericId = Number(rawId)
  await adminPost<unknown>('admin/notifications', {
    user_id: rawId && Number.isInteger(numericId) ? numericId : rawId,
    title: input.title.trim(),
    message: input.message.trim(),
  })
}
