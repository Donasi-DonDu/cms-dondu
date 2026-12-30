import {
  ApiError,
  apiDelete,
  apiGet,
  apiPost,
  apiPostForm,
  apiPut,
  apiPutForm,
  extractApiPagination,
  getAuthToken,
  type ApiPagination,
} from '@/shared/lib/api-client'

export type AdminRecord = Record<string, unknown>

export interface AdminPaginationQuery {
  page: number
  perPage: number
}

export interface PaginatedResult<T> {
  items: T[]
  pagination: ApiPagination
  payload: unknown
}

export function isRecord(value: unknown): value is AdminRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function asRecord(value: unknown): AdminRecord | null {
  return isRecord(value) ? value : null
}

export function asText(...values: unknown[]): string | null {
  for (const value of values) {
    if (typeof value === 'string' && value.trim()) return value.trim()
    if (typeof value === 'number' && Number.isFinite(value)) return String(value)
  }
  return null
}

export function asNumber(...values: unknown[]): number | null {
  for (const value of values) {
    if (typeof value === 'number' && Number.isFinite(value)) return value
    if (typeof value === 'string' && value.trim() && Number.isFinite(Number(value))) {
      return Number(value)
    }
  }
  return null
}

export function toNumber(value: unknown, fallback = 0): number {
  return asNumber(value) ?? fallback
}

export function asBool(value: unknown): boolean | null {
  if (typeof value === 'boolean') return value
  if (typeof value === 'number') {
    if (value === 1) return true
    if (value === 0) return false
  }
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase()
    if (['true', '1', 'yes', 'ya'].includes(normalized)) return true
    if (['false', '0', 'no', 'tidak'].includes(normalized)) return false
  }
  return null
}

export function requireAdminToken(): string {
  const token = getAuthToken()
  if (!token) throw new ApiError('Sesi admin tidak ditemukan. Silakan masuk kembali.', 401)
  return token
}

export function unwrapData(payload: unknown): unknown {
  if (isRecord(payload) && 'data' in payload) return payload.data
  return payload
}

export async function adminGet<T>(path: string): Promise<T> {
  return apiGet<T>(path, { token: requireAdminToken() })
}

export async function adminPost<T>(path: string, body?: unknown): Promise<T> {
  return apiPost<T>(path, body ?? {}, { token: requireAdminToken() })
}

export async function adminPut<T>(path: string, body?: unknown): Promise<T> {
  return apiPut<T>(path, body ?? {}, { token: requireAdminToken() })
}

export async function adminDelete<T>(path: string): Promise<T> {
  return apiDelete<T>(path, { token: requireAdminToken() })
}

export async function adminPutForm<T>(path: string, form: FormData): Promise<T> {
  return apiPutForm<T>(path, form, { token: requireAdminToken() })
}

export async function adminPostForm<T>(path: string, form: FormData): Promise<T> {
  return apiPostForm<T>(path, form, { token: requireAdminToken() })
}

export function buildQuery(params: Record<string, string | number | undefined | null>): string {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null) continue
    const text = String(value).trim()
    if (!text) continue
    query.set(key, text)
  }
  const serialized = query.toString()
  return serialized ? `?${serialized}` : ''
}

export function normalizePagination(
  payload: unknown,
  fallback: AdminPaginationQuery,
  itemCount: number,
): ApiPagination {
  const raw = extractApiPagination(payload)
  if (raw) {
    const currentPage = Math.max(1, toNumber(raw.current_page, fallback.page))
    const perPage = Math.max(1, toNumber(raw.per_page, fallback.perPage))
    const total = Math.max(0, toNumber(raw.total, itemCount))
    const lastPage = Math.max(1, toNumber(raw.last_page, Math.ceil(total / perPage) || 1))
    return {
      current_page: currentPage,
      per_page: perPage,
      total,
      last_page: lastPage,
    }
  }

  return {
    current_page: fallback.page,
    per_page: fallback.perPage,
    total: itemCount,
    last_page: Math.max(1, Math.ceil(itemCount / fallback.perPage)),
  }
}

export function extractList(
  payload: unknown,
  preferredKeys: string[] = [],
): { items: unknown[]; root: AdminRecord | null } {
  const data = unwrapData(payload)

  if (Array.isArray(data)) {
    return { items: data, root: null }
  }

  if (!isRecord(data)) {
    return { items: [], root: null }
  }

  if (Array.isArray(data.data)) return { items: data.data, root: data }

  for (const key of preferredKeys) {
    const candidate = data[key]
    if (Array.isArray(candidate)) return { items: candidate, root: data }
  }

  for (const key of ['items', 'rows', 'list', 'results']) {
    const candidate = data[key]
    if (Array.isArray(candidate)) return { items: candidate, root: data }
  }

  return { items: [], root: data }
}

export function extractArray(value: unknown): unknown[] {
  if (Array.isArray(value)) return value
  if (isRecord(value)) {
    if (Array.isArray(value.data)) return value.data
    for (const key of ['items', 'rows', 'list', 'results']) {
      const candidate = value[key]
      if (Array.isArray(candidate)) return candidate
    }
  }
  return []
}

export function pickDetailRoot(payload: unknown, keys: string[] = []): AdminRecord | null {
  const data = unwrapData(payload)
  if (!isRecord(data)) return null

  for (const key of keys) {
    const candidate = data[key]
    if (isRecord(candidate)) {
      return { ...data, ...candidate }
    }
  }

  return data
}

export function imageUrlFrom(value: unknown): string | null {
  if (typeof value === 'string' && value.trim()) return value.trim()
  if (isRecord(value)) {
    return asText(value.url, value.image_url, value.path, value.src)
  }
  return null
}

export function collectImageUrls(...values: unknown[]): string[] {
  const urls: string[] = []
  const push = (value: unknown) => {
    if (Array.isArray(value)) {
      for (const entry of value) push(entry)
      return
    }
    if (isRecord(value) && Array.isArray(value.data)) {
      push(value.data)
      return
    }
    const url = imageUrlFrom(value)
    if (url && !urls.includes(url)) urls.push(url)
  }

  for (const value of values) push(value)
  return urls
}

export function serializeDetailValue(value: unknown): string {
  if (value === null || value === undefined || value === '') return '-'
  if (typeof value === 'boolean') return value ? 'Ya' : 'Tidak'
  if (typeof value === 'string' || typeof value === 'number') return String(value)
  if (Array.isArray(value)) {
    if (value.length === 0) return '-'
    return value.map((entry) => serializeDetailValue(entry)).join(', ')
  }
  if (isRecord(value)) {
    const label = asText(value.name, value.title, value.label)
    if (label) return label
  }
  return '-'
}
