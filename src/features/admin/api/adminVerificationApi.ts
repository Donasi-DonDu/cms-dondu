import { ApiError, apiFetch, type ApiPagination } from '@/shared/lib/api-client'

import {
  adminGet,
  adminPost,
  asBool,
  asNumber,
  asRecord,
  asText,
  buildQuery,
  extractList,
  normalizePagination,
  pickDetailRoot,
  requireAdminToken,
  type AdminRecord,
  type AdminPaginationQuery,
} from './adminShared'

export interface AdminVerificationRow {
  id: string
  applicationNumber: string
  applicantName: string
  email: string
  phone: string | null
  status: string
  submittedAt: string | null
  reviewedAt: string | null
  nikMasked: string
  faceMatched: boolean | null
  similarityScore: number | null
  faceDetectedKtp: boolean | null
  faceDetectedSelfie: boolean | null
  raw: AdminRecord
}

export interface AdminVerificationChecklistItem {
  key: string
  label: string
  done: boolean
}

export interface AdminVerificationDetail extends AdminVerificationRow {
  fullName: string
  nik: string
  birthPlace: string | null
  birthDate: string | null
  gender: string | null
  address: string | null
  bankName: string | null
  bankAccountNumber: string | null
  bankAccountHolder: string | null
  adminNotes: string | null
  rejectionReason: string | null
  kycNotes: string | null
  checklist: AdminVerificationChecklistItem[]
}

export interface AdminVerificationListQuery extends AdminPaginationQuery {
  status?: string
  search?: string
}

export interface AdminVerificationListResult {
  items: AdminVerificationRow[]
  pagination: ApiPagination
}

const CHECKLIST_LABELS: Record<string, string> = {
  email_verified: 'Email terverifikasi',
  ktp_verified: 'KTP terverifikasi',
  face_verified: 'Verifikasi wajah',
  personal_data_completed: 'Data diri lengkap',
  bank_account_completed: 'Rekening bank lengkap',
}

function maskNik(value: string | null): string {
  if (!value) return '-'
  if (value.includes('*')) return value
  const compact = value.replace(/\s+/g, '')
  if (compact.length <= 4) return compact
  return `${compact.slice(0, 4)}${'*'.repeat(Math.max(4, compact.length - 8))}${compact.slice(-4)}`
}

function normalizeVerification(raw: unknown): AdminVerificationRow | null {
  if (!asRecord(raw)) return null
  const entry = asRecord(raw) as AdminRecord
  const application = asRecord(entry.application) ?? {}
  const user = asRecord(entry.user) ?? asRecord(application.user) ?? {}
  const kyc = asRecord(entry.kyc) ?? asRecord(entry.kyc_result) ?? asRecord(application.kyc) ?? {}
  const source: AdminRecord = { ...entry, ...application }

  const id = asText(source.id, entry.id, user.id)
  if (!id) return null

  const nik = asText(source.nik, entry.nik, kyc.extracted_nik, application.nik)
  const name =
    asText(source.full_name, entry.full_name, application.full_name, user.name, entry.applicant_name) ??
    'Tanpa nama'

  const similarity =
    asNumber(
      kyc.face_similarity_score,
      source.face_similarity_score,
      entry.face_similarity_score,
    ) ?? null

  return {
    id,
    applicationNumber:
      asText(
        source.application_number,
        entry.application_number,
        application.application_number,
      ) ?? `APP-${id}`,
    applicantName: name,
    email: asText(user.email, source.email, entry.email, application.email) ?? '-',
    phone: asText(source.phone, entry.phone, user.phone, application.phone),
    status: (asText(source.status, entry.status, application.status) ?? 'pending').toLowerCase(),
    submittedAt: asText(
      source.submitted_at,
      entry.submitted_at,
      source.created_at,
      entry.created_at,
    ),
    reviewedAt: asText(
      source.reviewed_at,
      entry.reviewed_at,
      source.updated_at,
      entry.updated_at,
    ),
    nikMasked: maskNik(nik),
    faceMatched:
      asBool(kyc.face_matched) ?? asBool(source.face_matched) ?? asBool(entry.face_matched) ?? null,
    similarityScore: similarity,
    faceDetectedKtp:
      asBool(kyc.face_detected_in_ktp) ??
      asBool(source.face_detected_in_ktp) ??
      asBool(entry.face_detected_in_ktp) ??
      null,
    faceDetectedSelfie:
      asBool(kyc.face_detected_in_selfie) ??
      asBool(source.face_detected_in_selfie) ??
      asBool(entry.face_detected_in_selfie) ??
      null,
    raw: entry,
  }
}

function normalizeDetail(payload: unknown): AdminVerificationDetail | null {
  const root = pickDetailRoot(payload, ['application', 'verification', 'fundraiser_verification'])
  if (!root) return null

  const application = asRecord(root.application) ?? {}
  const user = asRecord(root.user) ?? asRecord(application.user) ?? {}
  const kyc = asRecord(root.kyc) ?? asRecord(root.kyc_result) ?? asRecord(application.kyc) ?? {}
  const bank =
    asRecord(root.bank_account) ??
    asRecord(application.bank_account) ??
    asRecord(root.bank) ??
    {}
  const merged: AdminRecord = { ...root, ...application, user }
  const row = normalizeVerification(merged)
  if (!row) return null

  const fullName =
    asText(
      application.full_name,
      root.full_name,
      user.name,
      merged.full_name,
    ) ?? row.applicantName

  const checklistSource =
    asRecord(root.checklist) ?? asRecord(application.checklist) ?? asRecord(merged.checklist)
  const checklist: AdminVerificationChecklistItem[] = []
  if (checklistSource) {
    for (const [key, value] of Object.entries(checklistSource)) {
      checklist.push({
        key,
        label: CHECKLIST_LABELS[key] ?? key.replace(/_/g, ' '),
        done: asBool(value) ?? false,
      })
    }
  }
  if (checklist.length === 0) {
    const fallbackItems: Array<[string, unknown]> = [
      ['email_verified', merged.email_verified_at ?? user.email_verified_at],
      ['ktp_verified', kyc.face_detected_in_ktp ?? merged.face_detected_in_ktp],
      ['face_verified', kyc.face_matched ?? merged.face_matched],
      ['personal_data_completed', merged.full_name ?? application.full_name],
      ['bank_account_completed', merged.bank_account_number ?? bank.bank_account_number],
    ]
    for (const [key, value] of fallbackItems) {
      const done = key === 'personal_data_completed' || key === 'bank_account_completed'
        ? Boolean(value)
        : asBool(value) ?? false
      checklist.push({
        key,
        label: CHECKLIST_LABELS[key],
        done,
      })
    }
  }

  return {
    ...row,
    fullName,
    nik: asText(application.nik, root.nik, merged.nik, kyc.extracted_nik) ?? row.nikMasked,
    birthPlace: asText(application.birth_place, root.birth_place, merged.birth_place),
    birthDate: asText(application.birth_date, root.birth_date, merged.birth_date),
    gender: asText(application.gender, root.gender, merged.gender),
    address: asText(
      application.ktp_address,
      root.ktp_address,
      application.address,
      root.address,
      merged.address,
      merged.ktp_address,
    ),
    bankName: asText(
      application.bank_name,
      root.bank_name,
      merged.bank_name,
      bank.bank_name,
      bank.name,
    ),
    bankAccountNumber: asText(
      application.bank_account_number,
      root.bank_account_number,
      merged.bank_account_number,
      bank.bank_account_number,
      bank.account_number,
    ),
    bankAccountHolder: asText(
      application.bank_account_holder,
      root.bank_account_holder,
      merged.bank_account_holder,
      bank.bank_account_holder,
      bank.account_holder,
      bank.name,
    ),
    adminNotes: asText(application.admin_notes, root.admin_notes, merged.admin_notes),
    rejectionReason: asText(
      application.rejection_reason,
      root.rejection_reason,
      merged.rejection_reason,
    ),
    kycNotes: asText(kyc.kyc_notes, root.kyc_notes, merged.kyc_notes),
    checklist,
  }
}

export async function listAdminVerifications(
  query: AdminVerificationListQuery,
): Promise<AdminVerificationListResult> {
  const search = buildQuery({
    status: query.status,
    search: query.search,
    page: query.page,
    per_page: query.perPage,
  })
  const payload = await adminGet<unknown>(`admin/fundraiser-verifications${search}`)
  const { items } = extractList(payload, ['verifications', 'fundraiser_verifications'])
  const rows = items
    .map(normalizeVerification)
    .filter((row): row is AdminVerificationRow => row !== null)

  return {
    items: rows,
    pagination: normalizePagination(payload, query, rows.length),
  }
}

export async function getAdminVerificationDetail(id: string): Promise<AdminVerificationDetail> {
  const payload = await adminGet<unknown>(
    `admin/fundraiser-verifications/${encodeURIComponent(id)}`,
  )
  const detail = normalizeDetail(payload)
  if (!detail) throw new ApiError('Detail pengajuan verifikasi tidak ditemukan.', 404)
  return detail
}

export async function verifyFundraiserApplication(
  id: string,
  action: 'approve' | 'reject' | 'revision',
  notes?: string,
): Promise<void> {
  const trimmed = notes?.trim()
  const body =
    action === 'reject'
      ? { admin_notes: trimmed, rejection_reason: trimmed }
      : trimmed
        ? { admin_notes: trimmed }
        : {}
  await adminPost<unknown>(
    `admin/fundraiser-verifications/${encodeURIComponent(id)}/${action}`,
    body,
  )
}

export async function fetchVerificationKtpBlob(id: string): Promise<Blob> {
  const token = requireAdminToken()
  const response = await apiFetch(
    `admin/fundraiser-verifications/${encodeURIComponent(id)}/ktp`,
    { method: 'GET' },
    { token },
  )
  if (!response.ok) {
    throw new ApiError('Dokumen KTP tidak dapat dimuat.', response.status)
  }
  return response.blob()
}
