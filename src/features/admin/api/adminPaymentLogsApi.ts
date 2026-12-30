import type { ApiPagination } from '@/shared/lib/api-client'

import {
  adminGet,
  asRecord,
  asText,
  buildQuery,
  extractList,
  normalizePagination,
  type AdminPaginationQuery,
  type AdminRecord,
} from './adminShared'

export interface AdminPaymentLogRow {
  id: string
  transactionCode: string
  gatewayReference: string | null
  paymentMethod: string | null
  webhookStatus: string
  transactionStatus: string | null
  receivedAt: string | null
  raw: AdminRecord
}

export interface AdminPaymentLogListQuery extends AdminPaginationQuery {
  webhookStatus?: string
  transactionCode?: string
}

export interface AdminPaymentLogListResult {
  items: AdminPaymentLogRow[]
  pagination: ApiPagination
}

function normalizePaymentLog(raw: unknown): AdminPaymentLogRow | null {
  if (!asRecord(raw)) return null
  const entry = asRecord(raw) as AdminRecord

  const id = asText(entry.id, entry.log_id, entry.payment_log_id)
  if (!id) return null

  const transaction = asRecord(entry.transaction) ?? asRecord(entry.money_donation) ?? {}
  const payload = asRecord(entry.payload) ?? asRecord(entry.request_payload) ?? {}

  return {
    id,
    transactionCode:
      asText(
        entry.transaction_code,
        entry.order_id,
        entry.code,
        transaction.transaction_code,
        payload.transaction_code,
        payload.order_id,
      ) ?? '-',
    gatewayReference: asText(
      entry.gateway_reference,
      entry.reference,
      entry.transaction_id,
      entry.gateway_transaction_id,
      transaction.gateway_reference,
      payload.transaction_id,
    ),
    paymentMethod: asText(
      entry.payment_method,
      entry.payment_type,
      entry.method,
      transaction.payment_method,
      payload.payment_type,
    ),
    webhookStatus: (
      asText(entry.webhook_status, entry.status, entry.processing_status) ?? 'unknown'
    ).toLowerCase(),
    transactionStatus: asText(
      entry.transaction_status,
      entry.payment_status,
      transaction.payment_status,
      payload.transaction_status,
    ),
    receivedAt: asText(entry.received_at, entry.created_at, entry.processed_at),
    raw: entry,
  }
}

export async function listAdminPaymentLogs(
  query: AdminPaymentLogListQuery,
): Promise<AdminPaymentLogListResult> {
  const search = buildQuery({
    webhook_status: query.webhookStatus,
    transaction_code: query.transactionCode,
    page: query.page,
    per_page: query.perPage,
  })
  const payload = await adminGet<unknown>(`admin/payment-logs${search}`)
  const { items } = extractList(payload, ['payment_logs', 'logs'])
  const rows = items
    .map(normalizePaymentLog)
    .filter((row): row is AdminPaymentLogRow => row !== null)

  return {
    items: rows,
    pagination: normalizePagination(payload, query, rows.length),
  }
}
