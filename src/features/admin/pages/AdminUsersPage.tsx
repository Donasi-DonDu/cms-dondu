import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  BadgeCheck,
  Eye,
  Filter as FilterIcon,
  Pencil,
  Search,
  UserCheck,
  Users,
  UserX,
  X,
} from 'lucide-react'

import {
  listAdminUsers,
  updateAdminUserStatus,
  type AdminUserRow,
} from '@/features/admin/api/adminUsersApi'
import {
  getAdminDashboardMetrics,
  type AdminDashboardMetrics,
} from '@/features/admin/api/adminDashboardApi'
import { AdminPagination } from '@/features/admin/components/AdminPagination'
import { AdminShell } from '@/features/admin/components/AdminShell'
import {
  AdminStatGrid,
  type AdminStatItem,
} from '@/features/admin/components/console/AdminConsole'
import { UserDetailDrawer } from '@/features/admin/components/users/UserDetailDrawer'
import {
  UserFiltersPopover,
  type UserFilterValues,
} from '@/features/admin/components/users/UserFiltersPopover'
import { UserStatusModal } from '@/features/admin/components/users/UserStatusModal'
import {
  UserStatusBadge,
  UserVerification,
} from '@/features/admin/components/users/UserStatusDisplay'
import { useAdminSimulation } from '@/features/admin/data/adminSimulationStore'
import { formatNumber, getInitials } from '@/features/admin/utils/formatters'
import {
  formatUserDate,
  getAccountStatusMeta,
  getRoleLabel,
} from '@/features/admin/utils/userDisplay'
import { formatError, type ApiPagination } from '@/shared/lib/api-client'
import '@/features/admin/styles/admin-users.css'

type ViewState = 'loading' | 'success' | 'error'

const PER_PAGE = 10
const ROLE_VALUES = new Set(['user', 'admin'])
const ACCOUNT_STATUS_VALUES = new Set(['active', 'inactive', 'under_review'])
const FUNDRAISER_STATUS_VALUES = new Set(['approved', 'pending', 'revision', 'rejected', 'none'])
const SKELETON_COLUMNS = [
  '',
  'admu-col-phone',
  'admu-col-role',
  'admu-col-status',
  'admu-col-verified',
  'admu-col-date',
  '',
]

function parsePage(value: string | null): number {
  const parsed = Number.parseInt(value ?? '1', 10)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1
}

function pickValue(value: string | null, allowed: Set<string>): string {
  return value && allowed.has(value) ? value : ''
}

function buildUserSummaryItems(metrics: AdminDashboardMetrics): AdminStatItem[] {
  const { users, fundraisers } = metrics
  const activeShare = users.total > 0 ? Math.round((users.active / users.total) * 100) : 0

  return [
    {
      label: 'Total pengguna',
      value: formatNumber(users.total),
      hint: 'Seluruh akun terdaftar',
      icon: Users,
    },
    {
      label: 'Pengguna aktif',
      value: formatNumber(users.active),
      hint: `${activeShare}% dari total pengguna`,
      icon: UserCheck,
    },
    {
      label: 'Pengguna nonaktif',
      value: formatNumber(users.inactive),
      hint: 'Akun dengan akses dibatasi',
      icon: UserX,
    },
    {
      label: 'Penggalang terverifikasi',
      value: formatNumber(fundraisers.approved),
      hint: `${formatNumber(fundraisers.pending)} menunggu verifikasi`,
      icon: BadgeCheck,
    },
  ]
}

export default function AdminUsersPage() {
  const { pushToast } = useAdminSimulation()
  const [searchParams, setSearchParams] = useSearchParams()

  const page = parsePage(searchParams.get('page'))
  const search = searchParams.get('q')?.trim() ?? ''
  const filters: UserFilterValues = {
    role: pickValue(searchParams.get('role'), ROLE_VALUES),
    accountStatus: pickValue(searchParams.get('status'), ACCOUNT_STATUS_VALUES),
    fundraiserStatus: pickValue(searchParams.get('fundraiser'), FUNDRAISER_STATUS_VALUES),
  }

  const [searchInput, setSearchInput] = useState(search)
  const [syncedSearch, setSyncedSearch] = useState(search)
  const [users, setUsers] = useState<AdminUserRow[]>([])
  const [pagination, setPagination] = useState<ApiPagination | null>(null)
  const [viewState, setViewState] = useState<ViewState>('loading')
  const [failedKey, setFailedKey] = useState<string | null>(null)
  const [loadedKey, setLoadedKey] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [refreshKey, setRefreshKey] = useState(0)
  const [summaryMetrics, setSummaryMetrics] = useState<AdminDashboardMetrics | null>(null)
  const [summaryFailed, setSummaryFailed] = useState(false)

  const [filterOpen, setFilterOpen] = useState(false)
  const [drawerUserId, setDrawerUserId] = useState<string | null>(null)
  const [statusTarget, setStatusTarget] = useState<AdminUserRow | null>(null)

  const requestIdRef = useRef(0)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const filterWrapRef = useRef<HTMLDivElement>(null)
  const filterTriggerRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLElement>(null)

  const query = useMemo(
    () => ({
      search,
      role: filters.role,
      accountStatus: filters.accountStatus,
      fundraiserStatus: filters.fundraiserStatus,
      page,
      perPage: PER_PAGE,
      reloadKey,
    }),
    [
      search,
      filters.role,
      filters.accountStatus,
      filters.fundraiserStatus,
      page,
      reloadKey,
    ],
  )
  const queryKey = JSON.stringify(query)
  const displayState: ViewState =
    viewState === 'error' && failedKey !== null && failedKey !== queryKey
      ? 'loading'
      : viewState
  const isRefreshing = viewState === 'success' && loadedKey !== queryKey

  if (search !== syncedSearch) {
    setSyncedSearch(search)
    if (searchInput.trim() !== search) setSearchInput(search)
  }

  const patchParams = useCallback(
    (updates: Record<string, string | null>) => {
      setSearchParams(
        (previous) => {
          const next = new URLSearchParams(previous)
          for (const [key, value] of Object.entries(updates)) {
            if (value) next.set(key, value)
            else next.delete(key)
          }
          return next
        },
        { replace: true },
      )
    },
    [setSearchParams],
  )

  useEffect(() => {
    const normalized = searchInput.trim()
    if (normalized === search) return

    const timer = window.setTimeout(() => {
      patchParams({ q: normalized || null, page: null })
    }, 350)

    return () => window.clearTimeout(timer)
  }, [searchInput, search, patchParams])

  useEffect(() => {
    const requestId = ++requestIdRef.current
    const requestKey = JSON.stringify(query)

    listAdminUsers(query)
      .then((result) => {
        if (requestIdRef.current !== requestId) return
        setUsers(result.users)
        setPagination(result.pagination)
        setLoadedKey(requestKey)
        setFailedKey(null)
        setError('')
        setViewState('success')
      })
      .catch((loadError: unknown) => {
        if (requestIdRef.current !== requestId) return
        setUsers([])
        setPagination(null)
        setError(formatError(loadError))
        setLoadedKey(null)
        setFailedKey(requestKey)
        setViewState('error')
      })

    return () => {
      requestIdRef.current += 1
    }
  }, [query])

  useEffect(() => {
    let active = true

    getAdminDashboardMetrics()
      .then((metrics) => {
        if (!active) return
        setSummaryMetrics(metrics)
        setSummaryFailed(false)
      })
      .catch(() => {
        if (!active) return
        setSummaryFailed(true)
      })

    return () => {
      active = false
    }
  }, [reloadKey])

  const retryLoad = () => {
    setViewState('loading')
    setError('')
    setReloadKey((value) => value + 1)
  }

  useEffect(() => {
    if (viewState !== 'success' || !pagination) return
    if (page > pagination.last_page) {
      patchParams({ page: pagination.last_page > 1 ? String(pagination.last_page) : null })
    }
  }, [viewState, pagination, page, patchParams])

  useEffect(() => {
    if (!filterOpen) return

    const handlePointerDown = (event: MouseEvent) => {
      if (!filterWrapRef.current?.contains(event.target as Node)) setFilterOpen(false)
    }

    document.addEventListener('mousedown', handlePointerDown)
    return () => document.removeEventListener('mousedown', handlePointerDown)
  }, [filterOpen])

  const activeFilterCount = [
    filters.role,
    filters.accountStatus,
    filters.fundraiserStatus,
  ].filter(Boolean).length
  const hasAnyFilter = Boolean(search || activeFilterCount)

  const closeFilters = useCallback((restoreFocus = false) => {
    setFilterOpen(false)
    if (restoreFocus) {
      window.requestAnimationFrame(() => filterTriggerRef.current?.focus())
    }
  }, [])

  const handleFilterChange = (key: keyof UserFilterValues, value: string) => {
    const paramKey = key === 'accountStatus' ? 'status' : key === 'fundraiserStatus' ? 'fundraiser' : key
    patchParams({ [paramKey]: value || null, page: null })
  }

  const resetFilters = () => {
    patchParams({ role: null, status: null, fundraiser: null, page: null })
  }

  const resetAll = () => {
    setSearchInput('')
    setFilterOpen(false)
    patchParams({ q: null, role: null, status: null, fundraiser: null, page: null })
  }

  const clearSearch = () => {
    setSearchInput('')
    patchParams({ q: null, page: null })
    searchInputRef.current?.focus()
  }

  const goToPage = (nextPage: number) => {
    if (!pagination || nextPage < 1 || nextPage > pagination.last_page || nextPage === page) return
    patchParams({ page: nextPage === 1 ? null : String(nextPage) })
    panelRef.current?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'start',
    })
  }

  const closeDrawer = useCallback(() => setDrawerUserId(null), [])

  const handleConfirmStatus = async (nextStatus: string) => {
    if (!statusTarget) return
    const target = statusTarget
    await updateAdminUserStatus(target.id, nextStatus)
    pushToast(
      'success',
      `Status akun ${target.name} diubah menjadi ${getAccountStatusMeta(nextStatus).label}.`,
    )
    setRefreshKey((value) => value + 1)
    setReloadKey((value) => value + 1)
  }

  const selectedSummary = users.find((user) => user.id === drawerUserId) ?? null

  const firstItem = pagination
    ? pagination.total === 0
      ? 0
      : (pagination.current_page - 1) * pagination.per_page + 1
    : 0
  const lastItem = pagination && users.length > 0 ? firstItem + users.length - 1 : 0

  const footerText =
    displayState === 'loading'
      ? 'Memuat data pengguna...'
      : displayState === 'error'
        ? 'Data pengguna belum dapat ditampilkan'
        : pagination
          ? `Menampilkan ${firstItem}–${lastItem} dari ${pagination.total.toLocaleString('id-ID')} pengguna`
          : ''

  return (
    <AdminShell title="Manajemen Pengguna" showDataNotice={false}>
      <div className="admu">
        <header className="admu-header">
          <h1 className="admu-title">Manajemen Pengguna</h1>
          <p className="admu-subtitle">
            Kelola akun pengguna DonDu, status akun, dan verifikasi penggalang dana.
          </p>
        </header>

        {summaryMetrics ? (
          <AdminStatGrid items={buildUserSummaryItems(summaryMetrics)} />
        ) : !summaryFailed ? (
          <div className="admu-stats" aria-hidden="true">
            {Array.from({ length: 4 }, (_, index) => (
              <article key={index} className="admu-stat">
                <div className="admu-stat__text">
                  <span className="admu-skeleton admu-skeleton--line admu-skeleton--w40" />
                  <span
                    className="admu-skeleton admu-skeleton--line admu-skeleton--w60"
                    style={{ marginTop: 10, height: 18 }}
                  />
                </div>
              </article>
            ))}
          </div>
        ) : null}

        <section
          ref={panelRef}
          className="admu-panel"
          aria-label="Daftar pengguna DonDu"
          aria-busy={displayState === 'loading' || isRefreshing}
        >
          <div className="admu-progress" data-visible={isRefreshing} aria-hidden="true" />

          <div className="admu-toolbar">
            <div className="admu-search">
              <Search size={15} strokeWidth={1.9} aria-hidden="true" className="admu-search__icon" />
              <label htmlFor="admu-search-input" className="sr-only">
                Cari pengguna berdasarkan nama atau email
              </label>
              <input
                ref={searchInputRef}
                id="admu-search-input"
                type="search"
                className="admu-search__input"
                placeholder="Cari nama atau email"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                autoComplete="off"
                spellCheck={false}
              />
              {searchInput && (
                <button
                  type="button"
                  className="admu-search__clear"
                  onClick={clearSearch}
                  aria-label="Hapus kata kunci pencarian"
                >
                  <X size={14} strokeWidth={2} aria-hidden="true" />
                </button>
              )}
            </div>

            <div ref={filterWrapRef} className="admu-filter-anchor">
              <button
                ref={filterTriggerRef}
                type="button"
                className={`admu-btn admu-btn--outline${filterOpen ? ' is-open' : ''}`}
                aria-expanded={filterOpen}
                aria-controls="admu-filter-panel"
                onClick={() => setFilterOpen((previous) => !previous)}
              >
                <FilterIcon size={15} strokeWidth={1.9} aria-hidden="true" />
                <span>Filter</span>
                {activeFilterCount > 0 && (
                  <>
                    <span className="admu-filter-count" aria-hidden="true">
                      {activeFilterCount}
                    </span>
                    <span className="sr-only">, {activeFilterCount} filter aktif</span>
                  </>
                )}
              </button>

              {filterOpen && (
                <UserFiltersPopover
                  filters={filters}
                  onChange={handleFilterChange}
                  onReset={resetFilters}
                  onClose={closeFilters}
                />
              )}
            </div>
          </div>

          <span className="sr-only" role="status" aria-live="polite">
            {displayState === 'loading'
              ? 'Memuat data pengguna'
              : isRefreshing
                ? 'Memperbarui data pengguna'
                : ''}
          </span>

          <div className="admu-table-wrap">
            <table className="admu-table">
              <caption className="sr-only">
                Daftar pengguna DonDu beserta role, status akun, dan status verifikasi penggalang
              </caption>
              <thead>
                <tr>
                  <th scope="col">Pengguna</th>
                  <th scope="col" className="admu-col-phone">
                    Telepon
                  </th>
                  <th scope="col" className="admu-col-role">
                    Role
                  </th>
                  <th scope="col" className="admu-col-status">
                    Status akun
                  </th>
                  <th scope="col" className="admu-col-verified">
                    Verifikasi
                  </th>
                  <th scope="col" className="admu-col-date">
                    Terdaftar
                  </th>
                  <th scope="col" className="admu-col-actions">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody>
                {displayState === 'loading' &&
                  Array.from({ length: 6 }, (_, rowIndex) => (
                    <tr key={`skeleton-${rowIndex}`} className="admu-skeleton-row" aria-hidden="true">
                      {SKELETON_COLUMNS.map((columnClass, cellIndex) => (
                        <td key={cellIndex} className={`admu-cell ${columnClass}`}>
                          {cellIndex === 0 && (
                            <div className="admu-user">
                              <span className="admu-skeleton admu-skeleton--avatar" />
                              <div className="admu-user__text">
                                <span className="admu-skeleton admu-skeleton--line admu-skeleton--w60" />
                                <span className="admu-skeleton admu-skeleton--line admu-skeleton--w80" />
                              </div>
                            </div>
                          )}
                          {cellIndex === 3 && <span className="admu-skeleton admu-skeleton--pill" />}
                          {cellIndex === 4 && (
                            <span className="admu-skeleton admu-skeleton--line admu-skeleton--w70" />
                          )}
                          {cellIndex === 6 && (
                            <span className="admu-skeleton admu-skeleton--icon" />
                          )}
                          {(cellIndex === 1 || cellIndex === 2 || cellIndex === 5) && (
                            <span className="admu-skeleton admu-skeleton--line admu-skeleton--w60" />
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}

                {displayState === 'error' && (
                  <tr>
                    <td colSpan={7} className="admu-state-cell">
                      <div className="admu-state" role="alert">
                        <h2 className="admu-state__title">Daftar pengguna belum bisa dimuat</h2>
                        <p className="admu-state__text">{error}</p>
                        <button
                          type="button"
                          className="admu-btn admu-btn--quiet"
                          onClick={retryLoad}
                        >
                          Coba lagi
                        </button>
                      </div>
                    </td>
                  </tr>
                )}

                {displayState === 'success' && users.length === 0 && (
                  <tr>
                    <td colSpan={7} className="admu-state-cell">
                      <div className="admu-state">
                        <h2 className="admu-state__title">
                          {hasAnyFilter ? 'Tidak ada pengguna yang cocok' : 'Belum ada pengguna'}
                        </h2>
                        <p className="admu-state__text">
                          {hasAnyFilter
                            ? 'Coba kata kunci lain atau atur ulang filter untuk melihat pengguna lainnya.'
                            : 'Pengguna yang mendaftar ke DonDu akan muncul di halaman ini.'}
                        </p>
                        {hasAnyFilter && (
                          <button type="button" className="admu-btn admu-btn--quiet" onClick={resetAll}>
                            Atur ulang filter
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )}

                {displayState === 'success' &&
                  users.map((user) => (
                    <tr key={user.id}>
                      <td className="admu-cell">
                        <div className="admu-user">
                          <span className="admu-avatar" aria-hidden="true">
                            {getInitials(user.name)}
                          </span>
                          <div className="admu-user__text">
                            <p className="admu-user__name" title={user.name}>
                              {user.name}
                            </p>
                            <p className="admu-user__email" title={user.email || undefined}>
                              {user.email || '-'}
                            </p>
                            <div className="admu-user__mobile-status">
                              <UserStatusBadge status={user.accountStatus} />
                            </div>
                          </div>
                        </div>
                      </td>
                      <td
                        className="admu-cell admu-col-phone admu-tabular"
                        title={user.phone || undefined}
                      >
                        {user.phone || '-'}
                      </td>
                      <td className="admu-cell admu-col-role">{getRoleLabel(user.role)}</td>
                      <td className="admu-cell admu-col-status">
                        <UserStatusBadge status={user.accountStatus} />
                      </td>
                      <td className="admu-cell admu-col-verified">
                        <UserVerification role={user.role} fundraiserStatus={user.fundraiserStatus} />
                      </td>
                      <td className="admu-cell admu-col-date admu-nowrap">
                        {formatUserDate(user.joinedAt)}
                      </td>
                      <td className="admu-cell admu-col-actions">
                        <div className="admu-actions">
                          <button
                            type="button"
                            className="admu-icon-btn"
                            onClick={() => setDrawerUserId(user.id)}
                            aria-label={`Lihat detail ${user.name}`}
                            title="Lihat detail"
                          >
                            <Eye size={15} strokeWidth={1.9} aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            className="admu-icon-btn"
                            onClick={() => setStatusTarget(user)}
                            aria-label={`Ubah status akun ${user.name}`}
                            title="Ubah status akun"
                          >
                            <Pencil size={15} strokeWidth={1.9} aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          <footer className="admu-panel__foot">
            <p className="admu-panel__count" aria-live="polite">
              {footerText}
            </p>
            {displayState === 'success' && pagination && (
              <AdminPagination
                page={pagination.current_page}
                lastPage={pagination.last_page}
                onChange={goToPage}
                label="Paginasi daftar pengguna"
              />
            )}
          </footer>
        </section>
      </div>

      {drawerUserId && (
        <UserDetailDrawer
          key={drawerUserId}
          userId={drawerUserId}
          summary={selectedSummary}
          refreshKey={refreshKey}
          suspended={Boolean(statusTarget)}
          onClose={closeDrawer}
          onChangeStatus={setStatusTarget}
        />
      )}

      {statusTarget && (
        <UserStatusModal
          key={`${statusTarget.id}-${statusTarget.accountStatus}`}
          user={statusTarget}
          onClose={() => setStatusTarget(null)}
          onConfirm={handleConfirmStatus}
        />
      )}
    </AdminShell>
  )
}
