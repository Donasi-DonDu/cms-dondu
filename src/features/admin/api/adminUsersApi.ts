import {
  ApiError,
  apiGet,
  apiPut,
  extractApiPagination,
  getAuthToken,
  type ApiPagination,
} from '@/shared/lib/api-client'

export interface AdminUserRow {
  id: string
  name: string
  email: string
  phone: string | null
  role: string
  accountStatus: string
  fundraiserStatus: string
  campaignsCount: number | null
  donationsCount: number | null
  joinedAt: string | null
}

export interface AdminUserListQuery {
  search?: string
  role?: string
  accountStatus?: string
  fundraiserStatus?: string
  page: number
  perPage: number
}

export interface AdminUsersResult {
  users: AdminUserRow[]
  pagination: ApiPagination
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function asText(value: unknown): string | null {
  if (typeof value === 'string' && value.trim()) return value.trim()
  if (typeof value === 'number' && Number.isFinite(value)) return String(value)
  return null
}

function asCount(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string' && value.trim() && Number.isFinite(Number(value))) {
    return Number(value)
  }
  return null
}

function asNumber(value: unknown, fallback: number): number {
  const parsed = asCount(value)
  return parsed === null ? fallback : parsed
}

function requireToken(): string {
  const token = getAuthToken()
  if (!token) throw new ApiError('Sesi admin tidak ditemukan. Silakan masuk kembali.', 401)
  return token
}

function normalizeUser(raw: unknown): AdminUserRow | null {
  if (!isRecord(raw)) return null

  const id = asText(raw.id ?? raw.user_id ?? raw.uuid)
  if (!id) return null

  const fundraiser = isRecord(raw.fundraiser) ? raw.fundraiser : null
  const stats = isRecord(raw.stats) ? raw.stats : null
  const email = asText(raw.email) ?? ''
  const role = (asText(raw.role) ?? 'user').toLowerCase()

  const fundraiserStatus =
    asText(raw.fundraiser_status) ??
    asText(fundraiser?.status) ??
    asText(raw.verification_status) ??
    (raw.is_fundraiser === true ? 'approved' : 'none')

  return {
    id,
    name: asText(raw.name) ?? asText(raw.full_name) ?? asText(raw.username) ?? email ?? 'Tanpa nama',
    email,
    phone: asText(raw.phone) ?? asText(raw.phone_number),
    role,
    accountStatus: asText(raw.account_status) ?? asText(raw.status) ?? 'unknown',
    fundraiserStatus,
    campaignsCount:
      asCount(raw.campaigns_count) ??
      asCount(raw.total_campaigns) ??
      asCount(raw.campaign_count) ??
      asCount(stats?.campaigns_count),
    donationsCount:
      asCount(raw.donations_count) ??
      asCount(raw.total_donations) ??
      asCount(raw.donation_count) ??
      asCount(stats?.donations_count),
    joinedAt:
      asText(raw.created_at) ?? asText(raw.registered_at) ?? asText(raw.joined_at) ?? null,
  }
}

function normalizePagination(
  payload: unknown,
  query: Pick<AdminUserListQuery, 'page' | 'perPage'>,
  itemCount: number,
): ApiPagination {
  const raw = extractApiPagination(payload)
  if (raw) {
    const currentPage = Math.max(1, asNumber(raw.current_page, query.page))
    const perPage = Math.max(1, asNumber(raw.per_page, query.perPage))
    const total = Math.max(0, asNumber(raw.total, itemCount))
    const lastPage = Math.max(1, asNumber(raw.last_page, Math.ceil(total / perPage) || 1))
    return {
      current_page: currentPage,
      per_page: perPage,
      total,
      last_page: lastPage,
    }
  }

  return {
    current_page: query.page,
    per_page: query.perPage,
    total: itemCount,
    last_page: Math.max(1, Math.ceil(itemCount / query.perPage)),
  }
}

export async function listAdminUsers(
  query: AdminUserListQuery,
): Promise<AdminUsersResult> {
  const token = requireToken()
  const params = new URLSearchParams()

  if (query.search?.trim()) params.set('search', query.search.trim())
  if (query.role) params.set('role', query.role)
  if (query.accountStatus) params.set('account_status', query.accountStatus)
  if (query.fundraiserStatus) params.set('fundraiser_status', query.fundraiserStatus)
  params.set('page', String(query.page))
  params.set('per_page', String(query.perPage))

  const payload = await apiGet<unknown>(`admin/users?${params.toString()}`, { token })
  const data = isRecord(payload) ? payload.data : payload

  let rawItems: unknown[] = []
  if (Array.isArray(data)) {
    rawItems = data
  } else if (isRecord(data)) {
    if (Array.isArray(data.data)) rawItems = data.data
    else if (Array.isArray(data.users)) rawItems = data.users
  }

  const users = rawItems
    .map(normalizeUser)
    .filter((user): user is AdminUserRow => user !== null)

  return {
    users,
    pagination: normalizePagination(payload, query, users.length),
  }
}

export async function getAdminUserDetail(id: string): Promise<AdminUserRow> {
  const token = requireToken()
  const payload = await apiGet<unknown>(`admin/users/${encodeURIComponent(id)}`, { token })
  const data = isRecord(payload) ? payload.data : payload
  const rawUser = isRecord(data) && isRecord(data.user) ? data.user : data
  const user = normalizeUser(rawUser)

  if (!user) throw new ApiError('Detail pengguna tidak ditemukan.', 404)
  return user
}

export async function updateAdminUserStatus(id: string, status: string): Promise<void> {
  const token = requireToken()
  await apiPut<unknown>(
    `admin/users/${encodeURIComponent(id)}/status`,
    { account_status: status },
    { token },
  )
}
