import { ApiError, type ApiPagination } from '@/shared/lib/api-client'

import {
  adminGet,
  asBool,
  asNumber,
  asRecord,
  asText,
  buildQuery,
  extractList,
  normalizePagination,
  pickDetailRoot,
  unwrapData,
  type AdminPaginationQuery,
  type AdminRecord,
} from './adminShared'

export interface AdminMoneyDonation {
  id: string
  transactionCode: string
  donorName: string
  donorEmail: string | null
  campaignId: string | null
  campaignTitle: string | null
  amount: number
  serviceFee: number
  totalAmount: number
  paymentMethod: string
  paymentStatus: string
  paymentCode: string | null
  paymentUrl: string | null
  isAnonymous: boolean
  message: string | null
  paidAt: string | null
  expiredAt: string | null
  createdAt: string | null
  raw: AdminRecord
}

export interface AdminMoneyDonationDetail extends AdminMoneyDonation {
  donorPhone: string | null
  updatedAt: string | null
}

export interface AdminMoneyDonationSummary {
  transactionCount: number
  totalAmount: number
  paidCount: number
  paidAmount: number
  pendingCount: number
  failedCount: number
  expiredCount: number
  fromApi: boolean
}

export interface AdminMoneyDonationListQuery extends AdminPaginationQuery {
  paymentStatus?: string
  campaignId?: string
  search?: string
}

export interface AdminMoneyDonationListResult {
  items: AdminMoneyDonation[]
  pagination: ApiPagination
  summary: AdminMoneyDonationSummary
}

function normalizeMoneyDonation(raw: unknown): AdminMoneyDonation | null {
  if (!asRecord(raw)) return null
  const entry = asRecord(raw) as AdminRecord

  const id = asText(entry.id, entry.money_donation_id, entry.transaction_id)
  if (!id) return null

  const campaign = asRecord(entry.campaign) ?? {}
  const donor =
    asRecord(entry.donor) ?? asRecord(entry.user) ?? asRecord(entry.donatur) ?? {}
  const amount = asNumber(entry.amount, entry.nominal, entry.donation_amount) ?? 0
  const serviceFee = asNumber(entry.service_fee, entry.fee) ?? 0
  const totalAmount = asNumber(entry.total_amount, entry.total) ?? amount + serviceFee
  const anonymous = asBool(entry.is_anonymous) ?? false
  const donorName = anonymous
    ? 'Donatur Anonim'
    : asText(
        entry.donor_name,
        entry.donatur_name,
        donor.name,
        entry.user_name,
        entry.name,
      ) ?? 'Donatur'

  return {
    id,
    transactionCode:
      asText(entry.transaction_code, entry.code, entry.invoice_code, entry.order_id) ??
      `TRX-${id}`,
    donorName,
    donorEmail: anonymous
      ? null
      : asText(entry.donor_email, donor.email, entry.user_email, entry.email),
    campaignId: asText(entry.campaign_id, campaign.id),
    campaignTitle: asText(campaign.title, campaign.name, entry.campaign_title, entry.campaign_name),
    amount,
    serviceFee,
    totalAmount,
    paymentMethod: (asText(entry.payment_method, entry.method, entry.payment_type) ?? '-').toLowerCase(),
    paymentStatus: (asText(entry.payment_status, entry.status) ?? 'pending').toLowerCase(),
    paymentCode: asText(entry.payment_code, entry.va_number, entry.bill_key, entry.qr_string),
    paymentUrl: asText(entry.payment_url, entry.redirect_url),
    isAnonymous: anonymous,
    message: asText(entry.message, entry.donor_message, entry.note),
    paidAt: asText(entry.paid_at, entry.settlement_time, entry.payment_date),
    expiredAt: asText(entry.expired_at, entry.expiry_time),
    createdAt: asText(entry.created_at, entry.transaction_date),
    raw: entry,
  }
}

function extractSummary(
  payload: unknown,
  globalTotal: number | null,
  items: AdminMoneyDonation[],
): AdminMoneyDonationSummary {
  const data = unwrapData(payload)
  const dataRecord = asRecord(data)
  const candidate =
    asRecord(dataRecord?.summary) ??
    asRecord(dataRecord?.stats) ??
    asRecord(dataRecord?.statistics) ??
    asRecord(asRecord(dataRecord?.meta)?.summary)

  if (candidate) {
    const paidAmount = asNumber(
      candidate.paid_amount,
      candidate.total_paid,
      candidate.paid_total,
      candidate.nominal_paid,
    ) ?? 0
    const totalAmount = asNumber(
      candidate.total_amount,
      candidate.total_nominal,
      candidate.total_donation,
      candidate.total_donations,
      candidate.total,
    ) ?? 0
    return {
      transactionCount: asNumber(
        candidate.transaction_count,
        candidate.total_transactions,
        candidate.count,
        globalTotal,
      ) ?? globalTotal ?? items.length,
      totalAmount,
      paidCount: asNumber(candidate.paid_count, candidate.paid, candidate.success_count) ?? 0,
      paidAmount,
      pendingCount: asNumber(candidate.pending_count, candidate.pending) ?? 0,
      failedCount: asNumber(candidate.failed_count, candidate.failed) ?? 0,
      expiredCount: asNumber(candidate.expired_count, candidate.expired) ?? 0,
      fromApi: true,
    }
  }

  const countBy = (status: string) =>
    items.filter((item) => item.paymentStatus === status).length
  const paidItems = items.filter((item) => item.paymentStatus === 'paid')

  return {
    transactionCount: globalTotal ?? items.length,
    totalAmount: items.reduce((sum, item) => sum + item.amount, 0),
    paidCount: countBy('paid'),
    paidAmount: paidItems.reduce((sum, item) => sum + item.amount, 0),
    pendingCount: countBy('pending'),
    failedCount: countBy('failed'),
    expiredCount: countBy('expired'),
    fromApi: false,
  }
}

export async function listAdminMoneyDonations(
  query: AdminMoneyDonationListQuery,
): Promise<AdminMoneyDonationListResult> {
  const search = buildQuery({
    payment_status: query.paymentStatus,
    campaign_id: query.campaignId,
    search: query.search,
    page: query.page,
    per_page: query.perPage,
  })
  const payload = await adminGet<unknown>(`admin/money-donations${search}`)
  const { items } = extractList(payload, ['money_donations', 'donations'])
  const rows = items
    .map(normalizeMoneyDonation)
    .filter((row): row is AdminMoneyDonation => row !== null)
  const pagination = normalizePagination(payload, query, rows.length)

  return {
    items: rows,
    pagination,
    summary: extractSummary(payload, pagination.total, rows),
  }
}

export async function getAdminMoneyDonationDetail(
  id: string,
): Promise<AdminMoneyDonationDetail> {
  const payload = await adminGet<unknown>(`money-donations/${encodeURIComponent(id)}`)
  const root = pickDetailRoot(payload, ['money_donation', 'donation', 'transaction'])
  if (!root) throw new ApiError('Detail donasi uang tidak ditemukan.', 404)

  const row = normalizeMoneyDonation(root)
  if (!row) throw new ApiError('Detail donasi uang tidak ditemukan.', 404)

  const donor = asRecord(root.donor) ?? asRecord(root.user) ?? asRecord(root.donatur) ?? {}

  return {
    ...row,
    donorPhone: row.isAnonymous
      ? null
      : asText(row.raw.donor_phone, donor.phone, root.phone),
    updatedAt: asText(root.updated_at),
  }
}
