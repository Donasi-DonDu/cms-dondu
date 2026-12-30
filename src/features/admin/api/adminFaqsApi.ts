import { ApiError, type ApiPagination } from '@/shared/lib/api-client'

import {
  adminDelete,
  adminGet,
  adminPost,
  adminPut,
  asRecord,
  asText,
  buildQuery,
  extractList,
  normalizePagination,
  unwrapData,
  type AdminPaginationQuery,
  type AdminRecord,
} from './adminShared'

export interface AdminFaq {
  id: string
  question: string
  answer: string
  createdAt: string | null
  updatedAt: string | null
  raw: AdminRecord
}

export interface AdminFaqListQuery extends AdminPaginationQuery {
  search?: string
}

export interface AdminFaqListResult {
  items: AdminFaq[]
  pagination: ApiPagination
}

export interface AdminFaqInput {
  question: string
  answer: string
}

function normalizeFaq(raw: unknown): AdminFaq | null {
  if (!asRecord(raw)) return null
  const entry = asRecord(raw) as AdminRecord
  const id = asText(entry.id, entry.faq_id)
  if (!id) return null
  return {
    id,
    question: asText(entry.question, entry.title) ?? '-',
    answer: asText(entry.answer, entry.content, entry.description) ?? '-',
    createdAt: asText(entry.created_at),
    updatedAt: asText(entry.updated_at),
    raw: entry,
  }
}

export async function listAdminFaqs(query: AdminFaqListQuery): Promise<AdminFaqListResult> {
  const search = buildQuery({
    search: query.search,
    page: query.page,
    per_page: query.perPage,
  })
  const payload = await adminGet<unknown>(`admin/faqs${search}`)
  const { items } = extractList(payload, ['faqs'])
  const rows = items.map(normalizeFaq).filter((row): row is AdminFaq => row !== null)
  return {
    items: rows,
    pagination: normalizePagination(payload, query, rows.length),
  }
}

export async function getAdminFaq(id: string): Promise<AdminFaq> {
  const payload = await adminGet<unknown>(`admin/faqs/${encodeURIComponent(id)}`)
  const data = unwrapData(payload)
  const root = asRecord(data)
  const nested = root ? asRecord(root.faq) : null
  const candidate = root && nested ? { ...root, ...nested } : data
  const faq = normalizeFaq(candidate)
  if (!faq) throw new ApiError('FAQ tidak ditemukan.', 404)
  return faq
}

export async function createAdminFaq(input: AdminFaqInput): Promise<void> {
  await adminPost<unknown>('admin/faqs', {
    question: input.question.trim(),
    answer: input.answer.trim(),
  })
}

export async function updateAdminFaq(id: string, input: AdminFaqInput): Promise<void> {
  await adminPut<unknown>(`admin/faqs/${encodeURIComponent(id)}`, {
    question: input.question.trim(),
    answer: input.answer.trim(),
  })
}

export async function deleteAdminFaq(id: string): Promise<void> {
  await adminDelete<unknown>(`admin/faqs/${encodeURIComponent(id)}`)
}
