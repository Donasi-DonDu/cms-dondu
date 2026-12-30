import { ApiError, type ApiPagination } from '@/shared/lib/api-client'

import {
  adminGet,
  adminPost,
  asNumber,
  asRecord,
  asText,
  buildQuery,
  collectImageUrls,
  extractList,
  normalizePagination,
  pickDetailRoot,
  type AdminPaginationQuery,
  type AdminRecord,
} from './adminShared'

export interface AdminItemDonationRow {
  id: string
  title: string
  photoUrls: string[]
  categoryName: string | null
  donorName: string
  donorEmail: string | null
  donorPhone: string | null
  condition: string | null
  quantity: number
  unit: string | null
  city: string | null
  district: string | null
  status: string
  rejectionReason: string | null
  createdAt: string | null
  raw: AdminRecord
}

export interface AdminItemDonationDetail extends AdminItemDonationRow {
  description: string | null
  meetupPreferences: string[]
}

export interface AdminItemDonationListQuery extends AdminPaginationQuery {
  status?: string
  userId?: string
  search?: string
}

export interface AdminItemDonationListResult {
  items: AdminItemDonationRow[]
  pagination: ApiPagination
}

function normalizeStringList(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .map((entry) => {
        if (typeof entry === 'string') return entry.trim()
        if (asRecord(entry)) return asText(asRecord(entry)?.label, asRecord(entry)?.name) ?? ''
        return ''
      })
      .filter(Boolean)
  }
  if (typeof value === 'string' && value.trim()) {
    return value
      .split(',')
      .map((entry) => entry.trim())
      .filter(Boolean)
  }
  return []
}

function normalizeItemDonation(raw: unknown): AdminItemDonationRow | null {
  if (!asRecord(raw)) return null
  const entry = asRecord(raw) as AdminRecord

  const id = asText(entry.id, entry.item_donation_id)
  if (!id) return null

  const category =
    asRecord(entry.item_category) ?? asRecord(entry.category) ?? asRecord(entry.category_detail) ?? {}
  const donor = asRecord(entry.user) ?? asRecord(entry.donor) ?? asRecord(entry.owner) ?? {}

  return {
    id,
    title: asText(entry.title, entry.name, entry.item_name) ?? 'Tanpa nama barang',
    photoUrls: collectImageUrls(
      entry.photos,
      entry.images,
      entry.image_url,
      entry.photo_url,
      entry.thumbnail,
      entry.poster_url,
    ),
    categoryName: asText(category.name, entry.category_name, entry.item_category_name),
    donorName: asText(donor.name, entry.donor_name, entry.user_name) ?? '-',
    donorEmail: asText(donor.email, entry.donor_email, entry.user_email),
    donorPhone: asText(donor.phone, entry.donor_phone, entry.user_phone),
    condition: asText(entry.condition, entry.item_condition),
    quantity: asNumber(entry.quantity, entry.qty) ?? 0,
    unit: asText(entry.unit, entry.default_unit, category.default_unit),
    city:
      asText(entry.pickup_city, entry.city) ??
      asText(asRecord(entry.location)?.city),
    district:
      asText(entry.pickup_district, entry.district) ??
      asText(asRecord(entry.location)?.district),
    status: (asText(entry.status, entry.moderation_status) ?? 'pending_moderation').toLowerCase(),
    rejectionReason: asText(entry.rejection_reason, entry.admin_notes),
    createdAt: asText(entry.created_at, entry.submitted_at, entry.posted_at),
    raw: entry,
  }
}

function normalizeItemDonationDetail(payload: unknown): AdminItemDonationDetail | null {
  const root = pickDetailRoot(payload, ['item_donation', 'item', 'donation'])
  if (!root) return null

  const row = normalizeItemDonation(root)
  if (!row) return null

  return {
    ...row,
    description: asText(root.description, root.item_description) ?? null,
    meetupPreferences: normalizeStringList(
      root.meetup_preferences ?? root.meetup_preference ?? root.preferred_meetup,
    ),
  }
}

export async function listAdminItemDonations(
  query: AdminItemDonationListQuery,
): Promise<AdminItemDonationListResult> {
  const search = buildQuery({
    status: query.status,
    user_id: query.userId,
    search: query.search,
    page: query.page,
    per_page: query.perPage,
  })
  const payload = await adminGet<unknown>(`admin/item-donations${search}`)
  const { items } = extractList(payload, ['item_donations', 'items'])
  const rows = items
    .map(normalizeItemDonation)
    .filter((row): row is AdminItemDonationRow => row !== null)

  return {
    items: rows,
    pagination: normalizePagination(payload, query, rows.length),
  }
}

export async function getAdminItemDonationDetail(id: string): Promise<AdminItemDonationDetail> {
  const payload = await adminGet<unknown>(`admin/item-donations/${encodeURIComponent(id)}`)
  const detail = normalizeItemDonationDetail(payload)
  if (!detail) throw new ApiError('Detail donasi barang tidak ditemukan.', 404)
  return detail
}

export async function moderateItemDonation(
  id: string,
  action: 'approve' | 'reject',
  reason?: string,
): Promise<void> {
  const trimmed = reason?.trim()
  const body = action === 'reject' ? { rejection_reason: trimmed } : {}
  await adminPost<unknown>(
    `admin/item-donations/${encodeURIComponent(id)}/${action}`,
    body,
  )
}
