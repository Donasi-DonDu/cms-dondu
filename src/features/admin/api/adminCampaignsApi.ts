import { ApiError, type ApiPagination } from '@/shared/lib/api-client'

import {
  adminGet,
  adminPost,
  asNumber,
  asRecord,
  asText,
  buildQuery,
  extractList,
  imageUrlFrom,
  normalizePagination,
  pickDetailRoot,
  type AdminPaginationQuery,
  type AdminRecord,
} from './adminShared'

export interface AdminCampaignRow {
  id: string
  title: string
  posterUrl: string | null
  categoryName: string | null
  fundraiserName: string
  fundraiserEmail: string | null
  donationType: string
  targetAmount: number
  collectedAmount: number
  progressPercentage: number
  donorCount: number
  status: string
  createdAt: string | null
  raw: AdminRecord
}

export interface AdminCampaignDetail extends AdminCampaignRow {
  description: string | null
  purpose: string | null
  beneficiaries: string | null
  fundUsagePlan: string | null
  adminNotes: string | null
  rejectionReason: string | null
  startDate: string | null
  endDate: string | null
  reviewedAt: string | null
  fundraiserPhone: string | null
}

export interface AdminCampaignListQuery extends AdminPaginationQuery {
  status?: string
  search?: string
}

export interface AdminCampaignListResult {
  items: AdminCampaignRow[]
  pagination: ApiPagination
}

export type CampaignReviewAction = 'approve' | 'reject' | 'revision' | 'deactivate'

function normalizeCampaign(raw: unknown): AdminCampaignRow | null {
  if (!asRecord(raw)) return null
  const entry = asRecord(raw) as AdminRecord

  const id = asText(entry.id, entry.campaign_id)
  if (!id) return null

  const category = asRecord(entry.category) ?? {}
  const fundraiser =
    asRecord(entry.fundraiser) ?? asRecord(entry.user) ?? asRecord(entry.owner) ?? {}
  const target = asNumber(entry.target_amount, entry.target) ?? 0
  const collected =
    asNumber(entry.collected_amount, entry.collected, entry.current_amount, entry.raised_amount) ??
    0
  const progress =
    asNumber(entry.progress_percentage, entry.progress) ??
    (target > 0 ? Math.min(100, (collected / target) * 100) : 0)

  const posterUrl = imageUrlFrom(
    entry.poster_url ?? entry.poster ?? entry.image_url ?? entry.thumbnail,
  )

  return {
    id,
    title: asText(entry.title, entry.name, entry.campaign_title) ?? 'Tanpa judul',
    posterUrl,
    categoryName: asText(category.name, entry.category_name, entry.category),
    fundraiserName:
      asText(
        fundraiser.name,
        entry.fundraiser_name,
        entry.user_name,
        entry.owner_name,
      ) ?? '-',
    fundraiserEmail: asText(fundraiser.email, entry.fundraiser_email, entry.user_email),
    donationType: (asText(entry.donation_type, entry.type) ?? 'money').toLowerCase(),
    targetAmount: target,
    collectedAmount: collected,
    progressPercentage: progress,
    donorCount: asNumber(entry.donor_count, entry.donors_count) ?? 0,
    status: (asText(entry.status, entry.campaign_status) ?? 'draft').toLowerCase(),
    createdAt: asText(entry.created_at, entry.submitted_at),
    raw: entry,
  }
}

function normalizeCampaignDetail(payload: unknown): AdminCampaignDetail | null {
  const root = pickDetailRoot(payload, ['campaign'])
  if (!root) return null

  const row = normalizeCampaign(root)
  if (!row) return null

  const fundraiser =
    asRecord(root.fundraiser) ?? asRecord(root.user) ?? asRecord(root.owner) ?? {}

  return {
    ...row,
    description: asText(root.description, root.campaign_description),
    purpose: asText(root.purpose, root.goal, root.tujuan),
    beneficiaries: asText(root.beneficiaries, root.beneficiary, root.penerima_manfaat),
    fundUsagePlan: asText(root.fund_usage_plan, root.fund_usage, root.rencana_penggunaan_dana),
    adminNotes: asText(root.admin_notes, root.notes),
    rejectionReason: asText(root.rejection_reason, root.rejected_reason),
    startDate: asText(root.start_date),
    endDate: asText(root.end_date),
    reviewedAt: asText(root.reviewed_at),
    fundraiserPhone: asText(fundraiser.phone, root.fundraiser_phone),
  }
}

export async function listAdminCampaigns(
  query: AdminCampaignListQuery,
): Promise<AdminCampaignListResult> {
  const search = buildQuery({
    status: query.status,
    search: query.search,
    page: query.page,
    per_page: query.perPage,
  })
  const payload = await adminGet<unknown>(`admin/campaigns${search}`)
  const { items } = extractList(payload, ['campaigns'])
  const rows = items
    .map(normalizeCampaign)
    .filter((row): row is AdminCampaignRow => row !== null)

  return {
    items: rows,
    pagination: normalizePagination(payload, query, rows.length),
  }
}

export async function getAdminCampaignDetail(id: string): Promise<AdminCampaignDetail> {
  const payload = await adminGet<unknown>(`admin/campaigns/${encodeURIComponent(id)}`)
  const detail = normalizeCampaignDetail(payload)
  if (!detail) throw new ApiError('Detail campaign tidak ditemukan.', 404)
  return detail
}

export async function reviewAdminCampaign(
  id: string,
  action: CampaignReviewAction,
  notes?: string,
): Promise<void> {
  const trimmed = notes?.trim()
  await adminPost<unknown>(
    `admin/campaigns/${encodeURIComponent(id)}/${action}`,
    trimmed ? { admin_notes: trimmed } : {},
  )
}
