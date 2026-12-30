import { useEffect, useRef } from 'react'

export interface UserFilterValues {
  role: string
  accountStatus: string
  fundraiserStatus: string
}

const ROLE_OPTIONS = [
  { value: '', label: 'Semua role' },
  { value: 'user', label: 'User' },
  { value: 'admin', label: 'Admin' },
]

const ACCOUNT_STATUS_OPTIONS = [
  { value: '', label: 'Semua status' },
  { value: 'active', label: 'Aktif' },
  { value: 'inactive', label: 'Nonaktif' },
  { value: 'under_review', label: 'Dalam peninjauan' },
]

const FUNDRAISER_OPTIONS = [
  { value: '', label: 'Semua status' },
  { value: 'approved', label: 'Terverifikasi' },
  { value: 'pending', label: 'Menunggu verifikasi' },
  { value: 'revision', label: 'Perlu revisi' },
  { value: 'rejected', label: 'Ditolak' },
  { value: 'none', label: 'Belum terverifikasi' },
]

export function UserFiltersPopover({
  filters,
  onChange,
  onReset,
  onClose,
}: {
  filters: UserFilterValues
  onChange: (key: keyof UserFilterValues, value: string) => void
  onReset: () => void
  onClose: (restoreFocus?: boolean) => void
}) {
  const firstFieldRef = useRef<HTMLSelectElement>(null)
  const hasActiveFilter = Boolean(
    filters.role || filters.accountStatus || filters.fundraiserStatus,
  )

  useEffect(() => {
    firstFieldRef.current?.focus()
  }, [])

  return (
    <div
      id="admu-filter-panel"
      className="admu-filter-panel"
      role="group"
      aria-label="Filter pengguna"
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.preventDefault()
          event.stopPropagation()
          onClose(true)
        }
      }}
    >
      <label className="admu-field">
        <span className="admu-field__label">Role</span>
        <select
          ref={firstFieldRef}
          className="admu-select"
          value={filters.role}
          onChange={(event) => onChange('role', event.target.value)}
        >
          {ROLE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <label className="admu-field">
        <span className="admu-field__label">Status akun</span>
        <select
          className="admu-select"
          value={filters.accountStatus}
          onChange={(event) => onChange('accountStatus', event.target.value)}
        >
          {ACCOUNT_STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <label className="admu-field">
        <span className="admu-field__label">Verifikasi penggalang</span>
        <select
          className="admu-select"
          value={filters.fundraiserStatus}
          onChange={(event) => onChange('fundraiserStatus', event.target.value)}
        >
          {FUNDRAISER_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <div className="admu-filter-panel__foot">
        <button
          type="button"
          className="admu-text-btn"
          onClick={onReset}
          disabled={!hasActiveFilter}
        >
          Atur ulang
        </button>
        <button
          type="button"
          className="admu-btn admu-btn--quiet admu-btn--sm"
          onClick={() => onClose(true)}
        >
          Selesai
        </button>
      </div>
    </div>
  )
}
