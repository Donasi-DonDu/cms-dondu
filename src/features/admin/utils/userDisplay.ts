export type AccountStatusKind = 'active' | 'inactive' | 'under_review' | 'blocked' | 'unknown'

export interface AccountStatusMeta {
  kind: AccountStatusKind
  label: string
}

export interface AccountStatusOption {
  value: 'active' | 'inactive' | 'under_review'
  label: string
  description: string
}

export const ACCOUNT_STATUS_OPTIONS: AccountStatusOption[] = [
  {
    value: 'active',
    label: 'Aktif',
    description: 'Akun dapat masuk dan menggunakan seluruh fitur DonDu.',
  },
  {
    value: 'inactive',
    label: 'Nonaktif',
    description: 'Akun tidak dapat menggunakan fitur hingga diaktifkan kembali.',
  },
  {
    value: 'under_review',
    label: 'Dalam peninjauan',
    description: 'Akses akun dibatasi sementara selama admin memeriksa laporan atau aktivitas.',
  },
]

function normalizeToken(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_')
}

function humanizeToken(value: string): string {
  const cleaned = value.trim().replace(/[_-]+/g, ' ')
  if (!cleaned) return 'Tidak diketahui'
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1)
}

export function accountStatusKey(status: string): AccountStatusKind {
  switch (normalizeToken(status)) {
    case 'active':
    case 'aktif':
      return 'active'
    case 'inactive':
    case 'nonactive':
    case 'nonaktif':
      return 'inactive'
    case 'under_review':
    case 'review':
    case 'in_review':
    case 'pending_review':
      return 'under_review'
    case 'blocked':
    case 'suspended':
    case 'banned':
    case 'diblokir':
      return 'blocked'
    default:
      return 'unknown'
  }
}

export function getAccountStatusMeta(status: string): AccountStatusMeta {
  const kind = accountStatusKey(status)
  switch (kind) {
    case 'active':
      return { kind, label: 'Aktif' }
    case 'inactive':
      return { kind, label: 'Nonaktif' }
    case 'under_review':
      return { kind, label: 'Dalam peninjauan' }
    case 'blocked':
      return { kind, label: 'Diblokir' }
    default:
      return { kind, label: humanizeToken(status) }
  }
}

export type VerificationKind =
  | 'verified'
  | 'pending'
  | 'revision'
  | 'rejected'
  | 'unverified'
  | 'not_applicable'
  | 'unknown'

export interface VerificationMeta {
  kind: VerificationKind
  label: string
}

export function getVerificationMeta(role: string, fundraiserStatus: string): VerificationMeta {
  if (normalizeToken(role) === 'admin') {
    return { kind: 'not_applicable', label: '-' }
  }

  switch (normalizeToken(fundraiserStatus)) {
    case '':
    case 'none':
    case 'draft':
    case 'not_registered':
    case 'unregistered':
    case 'not_applied':
      return { kind: 'unverified', label: 'Belum terverifikasi' }
    case 'approved':
    case 'verified':
      return { kind: 'verified', label: 'Terverifikasi' }
    case 'pending':
    case 'pending_verification':
    case 'waiting':
      return { kind: 'pending', label: 'Menunggu verifikasi' }
    case 'revision':
    case 'revision_needed':
    case 'needs_revision':
      return { kind: 'revision', label: 'Perlu revisi' }
    case 'rejected':
      return { kind: 'rejected', label: 'Ditolak' }
    default:
      return { kind: 'unknown', label: humanizeToken(fundraiserStatus) }
  }
}

export function getRoleLabel(role: string): string {
  switch (normalizeToken(role)) {
    case 'admin':
    case 'administrator':
      return 'Admin'
    case 'user':
    default:
      return 'User'
  }
}

export function formatUserDate(value: string | null | undefined): string {
  if (!value) return '-'
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})/.exec(value)
  const date = dateOnly
    ? new Date(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]))
    : new Date(value)

  if (Number.isNaN(date.getTime())) return '-'
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

export function formatCount(value: number | null): string {
  if (value === null) return '-'
  return new Intl.NumberFormat('id-ID').format(value)
}
