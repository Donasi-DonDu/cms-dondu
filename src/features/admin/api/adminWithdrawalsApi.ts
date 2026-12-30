import { ApiError, type ApiPagination } from '@/shared/lib/api-client'

import {
  adminGet,
  adminPostForm,
  adminPut,
  adminPutForm,
  asNumber,
  asRecord,
  asText,
  buildQuery,
  collectImageUrls,
  extractList,
  normalizePagination,
  type AdminPaginationQuery,
  type AdminRecord,
} from './adminShared'

export interface AdminWithdrawalRow {
  id: string
  fundraiserName: string
  fundraiserEmail: string | null
  campaignId: string | null
  campaignTitle: string | null
  campaignAvailableBalance: number | null
  amount: number
  bankName: string | null
  bankAccountNumber: string | null
  bankAccountHolder: string | null
  purposeNote: string | null
  status: string
  createdAt: string | null
  reviewedAt: string | null
  transferReference: string | null
  transferProofUrls: string[]
  adminNotes: string | null
  rejectionReason: string | null
  raw: AdminRecord
}

export interface AdminWithdrawalListQuery extends AdminPaginationQuery {
  status?: string
  campaignId?: string
  search?: string
}

export interface AdminWithdrawalListResult {
  items: AdminWithdrawalRow[]
  pagination: ApiPagination
}

export interface VerifyWithdrawalPayload {
  status: 'disbursed' | 'rejected'
  transferReference?: string
  transferProof?: File | null
  adminNotes?: string
}

function normalizeWithdrawal(raw: unknown): AdminWithdrawalRow | null {
  if (!asRecord(raw)) return null
  const entry = asRecord(raw) as AdminRecord

  const id = asText(entry.id, entry.withdrawal_id)
  if (!id) return null

  const campaign = asRecord(entry.campaign) ?? {}
  const fundraiser =
    asRecord(entry.fundraiser) ??
    asRecord(entry.user) ??
    asRecord(entry.owner) ??
    asRecord(campaign.user) ??
    asRecord(campaign.fundraiser) ??
    {}
  const bankAccount = asRecord(entry.bank_account) ?? {}

  const proofUrls = collectImageUrls(
    entry.transfer_proof,
    entry.transfer_proofs,
    entry.transfer_proof_url,
    entry.transfer_proof_urls,
    entry.transfer_proof_path,
    entry.proof_url,
  )

  return {
    id,
    fundraiserName:
      asText(fundraiser.name, entry.fundraiser_name, entry.user_name, entry.bank_account_holder) ??
      '-',
    fundraiserEmail: asText(fundraiser.email, entry.fundraiser_email, entry.user_email),
    campaignId: asText(entry.campaign_id, campaign.id),
    campaignTitle: asText(campaign.title, campaign.name, entry.campaign_title, entry.campaign_name),
    campaignAvailableBalance: asNumber(
      entry.campaign_available_balance,
      entry.available_balance,
      entry.campaign_balance,
      campaign.available_balance,
      campaign.remaining_balance,
      campaign.balance,
    ),
    amount: asNumber(entry.amount, entry.withdrawal_amount, entry.nominal) ?? 0,
    bankName: asText(entry.bank_name, bankAccount.bank_name, bankAccount.name),
    bankAccountNumber: asText(
      entry.bank_account_number,
      entry.account_number,
      bankAccount.bank_account_number,
      bankAccount.account_number,
    ),
    bankAccountHolder: asText(
      entry.bank_account_holder,
      entry.bank_account_name,
      entry.account_holder,
      bankAccount.bank_account_holder,
      bankAccount.account_holder,
    ),
    purposeNote: asText(
      entry.purpose_note,
      entry.purpose,
      entry.purpose_description,
      entry.notes,
    ),
    status: (asText(entry.status, entry.withdrawal_status) ?? 'pending').toLowerCase(),
    createdAt: asText(entry.created_at, entry.requested_at, entry.submitted_at),
    reviewedAt: asText(entry.reviewed_at, entry.verified_at, entry.disbursed_at),
    transferReference: asText(
      entry.transfer_reference,
      entry.transfer_ref,
      entry.reference_number,
    ),
    transferProofUrls: proofUrls,
    adminNotes: asText(entry.admin_notes, entry.notes),
    rejectionReason: asText(entry.rejection_reason, entry.rejected_reason),
    raw: entry,
  }
}

export async function listAdminWithdrawals(
  query: AdminWithdrawalListQuery,
): Promise<AdminWithdrawalListResult> {
  const search = buildQuery({
    status: query.status,
    campaign_id: query.campaignId,
    search: query.search,
    page: query.page,
    per_page: query.perPage,
  })
  const payload = await adminGet<unknown>(`admin/withdrawals${search}`)
  const { items } = extractList(payload, ['withdrawals'])
  const rows = items
    .map(normalizeWithdrawal)
    .filter((row): row is AdminWithdrawalRow => row !== null)

  return {
    items: rows,
    pagination: normalizePagination(payload, query, rows.length),
  }
}

export async function verifyAdminWithdrawal(
  id: string,
  payload: VerifyWithdrawalPayload,
): Promise<void> {
  const path = `admin/withdrawals/${encodeURIComponent(id)}/verify`

  if (payload.status === 'rejected') {
    await adminPut<unknown>(path, {
      status: 'rejected',
      admin_notes: payload.adminNotes?.trim(),
    })
    return
  }

  const reference = payload.transferReference?.trim()
  if (payload.transferProof) {
    const form = new FormData()
    form.set('status', 'disbursed')
    if (reference) form.set('transfer_reference', reference)
    form.append('transfer_proof[]', payload.transferProof)
    try {
      await adminPutForm<unknown>(path, form)
    } catch (error) {
      if (!(error instanceof ApiError)) throw error
      const proofFieldMissing = Object.keys(error.fields).some((key) =>
        key.startsWith('transfer_proof'),
      )
      if (![405, 415].includes(error.status) && !(error.status === 422 && proofFieldMissing)) {
        throw error
      }
      // PHP hanya mem-parsing multipart pada POST; kirim ulang sebagai POST dengan method spoofing.
      form.set('_method', 'PUT')
      await adminPostForm<unknown>(path, form)
    }
    return
  }

  await adminPut<unknown>(path, {
    status: 'disbursed',
    transfer_reference: reference,
  })
}
