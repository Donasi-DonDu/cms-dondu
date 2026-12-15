import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'

import '@/features/admin/styles/admin.css'

import { AdminLogo } from '@/features/admin/components/AdminLogo'
import { CommandPaletteModal } from '@/features/admin/components/CommandPaletteModal'
import { useAdminSimulation } from '@/features/admin/data/adminSimulationStore'
import type { ViewDataState } from '@/features/admin/types/admin'
import { clearAdminSession } from '@/features/admin/utils/adminAuth'

interface NavItemConfig {
  label: string
  to: string
  badgeCount?: number
  end?: boolean
}

interface NavGroupConfig {
  title: string
  items: NavItemConfig[]
}

const STATE_OPTIONS: Array<{ value: ViewDataState; label: string }> = [
  { value: 'normal', label: 'Normal' },
  { value: 'loading', label: 'Loading' },
  { value: 'empty', label: 'Empty' },
  { value: 'error', label: 'Error' },
]

export function AdminShell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string
  subtitle?: string
  actions?: ReactNode
  children: ReactNode
}) {
  const navigate = useNavigate()
  const {
    goods,
    fundraiserApps,
    withdrawals,
    reports,
    campaigns,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    profile,
    viewStateOverride,
    setViewStateOverride,
    toasts,
    dismissToast,
  } = useAdminSimulation()

  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [commandOpen, setCommandOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [logoutModalOpen, setLogoutModalOpen] = useState(false)

  const mobileTriggerRef = useRef<HTMLButtonElement>(null)
  const notifWrapRef = useRef<HTMLDivElement>(null)
  const profileWrapRef = useRef<HTMLDivElement>(null)

  const pendingGoods = goods.filter((g) => g.status === 'Pending').length
  const pendingApps = fundraiserApps.filter((a) => a.status === 'Pending').length
  const pendingCampaigns = campaigns.filter((c) => c.status === 'Pending').length
  const pendingWithdrawals = withdrawals.filter((w) => w.status === 'Pending').length
  const pendingReports = reports.filter(
    (r) => r.status === 'Pending' || r.status === 'In Review',
  ).length
  const unreadNotifs = notifications.filter((n) => !n.read).length

  const navGroups: NavGroupConfig[] = useMemo(
    () => [
      {
        title: 'Ringkasan',
        items: [{ label: 'Dashboard', to: '/admin', end: true }],
      },
      {
        title: 'Moderasi & Katalog',
        items: [
          {
            label: 'Daftar Barang',
            to: '/admin/barang',
            badgeCount: pendingGoods,
            end: true,
          },
          { label: 'Kategori Barang', to: '/admin/barang/kategori' },
          { label: 'Permintaan Barang', to: '/admin/permintaan-barang' },
          {
            label: 'Campaign',
            to: '/admin/campaign',
            badgeCount: pendingCampaigns,
          },
          {
            label: 'Pengguna',
            to: '/admin/pengguna',
            badgeCount: pendingApps,
          },
        ],
      },
      {
        title: 'Keuangan & Audit',
        items: [
          { label: 'Donasi Uang', to: '/admin/donasi-uang' },
          {
            label: 'Penarikan Dana',
            to: '/admin/penarikan-dana',
            badgeCount: pendingWithdrawals,
          },
          {
            label: 'Laporan & Transparansi',
            to: '/admin/laporan',
            badgeCount: pendingReports,
          },
        ],
      },
      {
        title: 'Sistem',
        items: [
          {
            label: 'Notifikasi',
            to: '/admin/notifikasi',
            badgeCount: unreadNotifs,
          },
          { label: 'Log Aktivitas', to: '/admin/log-aktivitas' },
          { label: 'Pengaturan', to: '/admin/pengaturan' },
        ],
      },
    ],
    [
      pendingGoods,
      pendingCampaigns,
      pendingApps,
      pendingWithdrawals,
      pendingReports,
      unreadNotifs,
    ],
  )

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCommandOpen((prev) => !prev)
      }
      if (e.key === 'Escape') {
        if (mobileNavOpen) {
          setMobileNavOpen(false)
          mobileTriggerRef.current?.focus()
        }
        setNotifOpen(false)
        setProfileOpen(false)
        setLogoutModalOpen(false)
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [mobileNavOpen])

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (notifOpen && notifWrapRef.current && !notifWrapRef.current.contains(e.target as Node)) {
        setNotifOpen(false)
      }
      if (
        profileOpen &&
        profileWrapRef.current &&
        !profileWrapRef.current.contains(e.target as Node)
      ) {
        setProfileOpen(false)
      }
    }
    document.addEventListener('mousedown', onPointerDown)
    return () => document.removeEventListener('mousedown', onPointerDown)
  }, [notifOpen, profileOpen])

  const handleLogout = () => {
    clearAdminSession()
    setLogoutModalOpen(false)
    navigate('/admin/login', {
      replace: true,
      state: { notice: 'Anda telah keluar dari Admin Dashboard DonDu.' },
    })
  }

  // Sidebar berbasis tipografi penuh (tanpa ikon di setiap item menu).
  const renderNavContent = (isMobileSheet = false) => (
    <div className="flex h-full flex-col bg-white">
      <div className="flex h-[60px] items-center justify-between border-b border-[#E6EBE8] px-5">
        <Link to="/admin" aria-label="Beranda Admin DonDu" className="rounded-lg py-1">
          <AdminLogo />
        </Link>

        {isMobileSheet && (
          <button
            type="button"
            onClick={() => {
              setMobileNavOpen(false)
              mobileTriggerRef.current?.focus()
            }}
            aria-label="Tutup menu navigasi"
            className="rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-[#5A6861] hover:bg-[#F2F5F3]"
          >
            Tutup
          </button>
        )}
      </div>

      <nav
        aria-label="Navigasi Admin DonDu"
        className="admin-scroll flex-1 space-y-6 overflow-y-auto px-3 py-5"
      >
        {navGroups.map((group) => (
          <div key={group.title}>
            <p className="mb-1.5 px-3 text-[11px] font-medium tracking-wider text-[#8C9992] uppercase">
              {group.title}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileNavOpen(false)}
                    className={({ isActive }) =>
                      [
                        'relative flex min-h-[38px] items-center justify-between gap-2 rounded-[8px] px-3 py-1.5 text-[13.5px] transition-colors',
                        isActive
                          ? 'bg-[#EDF9F6] font-semibold text-[#056B4A]'
                          : 'font-normal text-[#5A6861] hover:bg-[#F8FAF9] hover:text-[#111815]',
                      ].join(' ')
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && (
                          <span
                            aria-hidden="true"
                            className="absolute left-0 top-2 bottom-2 w-[2px] rounded-r-full bg-[#06865D]"
                          />
                        )}
                        <span className="truncate">{item.label}</span>
                        {typeof item.badgeCount === 'number' && item.badgeCount > 0 && (
                          <span
                            aria-label={`${item.badgeCount} item menunggu`}
                            className={`admin-tabular ml-2 shrink-0 rounded-md px-1.5 py-0.5 text-[11px] ${
                              isActive
                                ? 'bg-white font-semibold text-[#056B4A]'
                                : 'bg-[#F2F5F3] font-medium text-[#5A6861]'
                            }`}
                          >
                            {item.badgeCount}
                          </span>
                        )}
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    </div>
  )

  return (
    <div className="admin-root flex min-h-svh w-full bg-[#F8FAF9] text-[#111815]">
      {/* Desktop Typography-First Sidebar */}
      <aside className="hidden w-[228px] shrink-0 border-r border-[#E6EBE8] bg-white lg:sticky lg:top-0 lg:block lg:h-svh">
        {renderNavContent()}
      </aside>

      {/* Mobile / Tablet Sheet */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-[75] flex lg:hidden">
          <div
            className="absolute inset-0 bg-[#111815]/35"
            onClick={() => {
              setMobileNavOpen(false)
              mobileTriggerRef.current?.focus()
            }}
            aria-hidden="true"
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Menu Navigasi Admin"
            className="relative z-10 h-full w-[264px] max-w-[85vw] border-r border-[#E6EBE8] bg-white"
          >
            {renderNavContent(true)}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 border-b border-[#E6EBE8] bg-white/90 backdrop-blur-sm">
          <div className="mx-auto flex h-[60px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                ref={mobileTriggerRef}
                type="button"
                onClick={() => setMobileNavOpen(true)}
                aria-expanded={mobileNavOpen}
                aria-label="Buka menu navigasi Admin"
                className="flex h-10 items-center rounded-[10px] border border-[#E6EBE8] px-3 text-[13px] font-medium text-[#111815] hover:bg-[#F2F5F3] lg:hidden"
              >
                Menu
              </button>

              <h1 className="truncate text-[16px] font-semibold text-[#111815] sm:text-[18px]">
                {title}
              </h1>
            </div>

            <div className="flex items-center gap-3">
              {actions}

              <button
                type="button"
                onClick={() => setCommandOpen(true)}
                aria-label="Buka pencarian cepat (Ctrl+K)"
                className="inline-flex h-9 items-center gap-3 rounded-[10px] border border-[#E6EBE8] bg-[#F8FAF9] px-3 text-[13px] text-[#5A6861] hover:border-[#06865D]/40 hover:text-[#111815]"
              >
                <span>Cari...</span>
                <kbd className="hidden text-[11px] font-medium text-[#8C9992] sm:inline">
                  Ctrl+K
                </kbd>
              </button>

              <div ref={notifWrapRef} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen((prev) => !prev)
                    setProfileOpen(false)
                  }}
                  aria-expanded={notifOpen}
                  aria-label={`Notifikasi Admin (${unreadNotifs} belum dibaca)`}
                  className="relative flex h-9 items-center gap-1.5 rounded-[10px] px-2.5 text-[13px] font-medium text-[#5A6861] hover:bg-[#F2F5F3] hover:text-[#111815]"
                >
                  <span>Notifikasi</span>
                  {unreadNotifs > 0 && (
                    <span className="admin-tabular inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#EDF9F6] px-1.5 text-[11px] font-semibold text-[#056B4A]">
                      {unreadNotifs}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div
                    role="region"
                    aria-label="Daftar notifikasi terbaru"
                    className="admin-elevated-shadow absolute right-0 mt-2 w-[320px] max-w-[calc(100vw-2rem)] rounded-2xl border border-[#E6EBE8] bg-white p-3"
                  >
                    <div className="flex items-center justify-between border-b border-[#E6EBE8] px-2 pb-2">
                      <span className="text-[13px] font-semibold text-[#111815]">
                        Notifikasi ({unreadNotifs})
                      </span>
                      {unreadNotifs > 0 && (
                        <button
                          type="button"
                          onClick={markAllNotificationsRead}
                          className="text-[12px] font-medium text-[#056B4A] hover:underline"
                        >
                          Tandai dibaca
                        </button>
                      )}
                    </div>
                    <ul className="admin-scroll mt-1.5 max-h-[260px] divide-y divide-[#F2F5F3] overflow-y-auto">
                      {notifications.slice(0, 4).map((item) => (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => {
                              markNotificationRead(item.id)
                              setNotifOpen(false)
                              navigate(item.targetRoute)
                            }}
                            className="w-full rounded-lg px-2 py-2.5 text-left hover:bg-[#F8FAF9]"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[13px] font-medium text-[#111815]">
                                {item.title}
                              </span>
                              {!item.read && (
                                <span
                                  aria-label="Belum dibaca"
                                  className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#06865D]"
                                />
                              )}
                            </div>
                            <p className="mt-0.5 line-clamp-2 text-[12px] text-[#5A6861]">
                              {item.detail}
                            </p>
                          </button>
                        </li>
                      ))}
                    </ul>
                    <Link
                      to="/admin/notifikasi"
                      onClick={() => setNotifOpen(false)}
                      className="mt-2 block border-t border-[#E6EBE8] pt-2 text-center text-[12.5px] font-medium text-[#056B4A] hover:underline"
                    >
                      Lihat semua notifikasi
                    </Link>
                  </div>
                )}
              </div>

              <div ref={profileWrapRef} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen((prev) => !prev)
                    setNotifOpen(false)
                  }}
                  aria-expanded={profileOpen}
                  aria-label="Menu profil Admin"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#06865D] text-[12px] font-semibold text-white hover:bg-[#056B4A]"
                >
                  AD
                </button>

                {profileOpen && (
                  <div
                    role="menu"
                    aria-label="Menu akun Admin"
                    className="admin-elevated-shadow absolute right-0 mt-2 w-[240px] rounded-2xl border border-[#E6EBE8] bg-white p-2"
                  >
                    <div className="border-b border-[#E6EBE8] px-2.5 py-2">
                      <p className="text-[13px] font-semibold text-[#111815]">
                        {profile.name}
                      </p>
                      <p className="text-[11.5px] text-[#5A6861]">
                        {profile.email} · Simulasi MVP
                      </p>
                    </div>

                    <div className="py-1">
                      <Link
                        to="/admin/pengaturan"
                        onClick={() => setProfileOpen(false)}
                        className="flex min-h-[36px] items-center rounded-lg px-2.5 text-[13px] text-[#111815] hover:bg-[#F8FAF9]"
                      >
                        Profil & Pengaturan
                      </Link>
                      <Link
                        to="/admin/log-aktivitas"
                        onClick={() => setProfileOpen(false)}
                        className="flex min-h-[36px] items-center rounded-lg px-2.5 text-[13px] text-[#111815] hover:bg-[#F8FAF9]"
                      >
                        Log Aktivitas
                      </Link>
                      <Link
                        to="/"
                        onClick={() => setProfileOpen(false)}
                        className="flex min-h-[36px] items-center rounded-lg px-2.5 text-[13px] text-[#111815] hover:bg-[#F8FAF9]"
                      >
                        Situs Publik DonDu
                      </Link>
                    </div>

                    <div className="border-t border-[#E6EBE8] px-2.5 py-2">
                      <p className="mb-1.5 text-[11px] font-medium text-[#5A6861]">
                        Pratinjau State Data
                      </p>
                      <div className="grid grid-cols-2 gap-1">
                        {STATE_OPTIONS.map((opt) => (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => setViewStateOverride(opt.value)}
                            className={`rounded-md px-2 py-1 text-[11.5px] font-medium ${
                              viewStateOverride === opt.value
                                ? 'bg-[#EDF9F6] text-[#056B4A]'
                                : 'text-[#5A6861] hover:bg-[#F2F5F3]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="border-t border-[#E6EBE8] pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false)
                          setLogoutModalOpen(true)
                        }}
                        className="flex min-h-[36px] w-full items-center rounded-lg px-2.5 text-left text-[13px] font-medium text-[#B42318] hover:bg-[#FFF1F1]"
                      >
                        Keluar
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1360px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
            <div>
              {subtitle && (
                <p className="text-[13.5px] text-[#5A6861]">{subtitle}</p>
              )}
            </div>
            <span className="text-[11.5px] font-medium text-[#8C9992]">
              Data Simulasi MVP
            </span>
          </div>
          {children}
        </main>
      </div>

      <CommandPaletteModal
        isOpen={commandOpen}
        onClose={() => setCommandOpen(false)}
      />

      {logoutModalOpen && (
        <div className="fixed inset-0 z-[85] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-[#111815]/40"
            onClick={() => setLogoutModalOpen(false)}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Konfirmasi keluar dari Admin"
            className="admin-elevated-shadow relative z-10 w-full max-w-[400px] rounded-2xl border border-[#E6EBE8] bg-white p-6"
          >
            <h2 className="text-[18px] font-semibold text-[#111815]">
              Keluar dari Admin Dashboard?
            </h2>
            <p className="mt-1.5 text-[13.5px] text-[#5A6861]">
              Sesi Administrator akan diakhiri. Anda dapat masuk kembali kapan saja.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setLogoutModalOpen(false)}
                className="min-h-[40px] rounded-[10px] px-4 text-[13.5px] font-medium text-[#5A6861] hover:bg-[#F2F5F3]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="min-h-[40px] rounded-[10px] bg-[#D92D20] px-5 text-[13.5px] font-semibold text-white hover:bg-[#B42318]"
              >
                Keluar
              </button>
            </div>
          </div>
        </div>
      )}

      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed bottom-4 right-4 z-[90] flex w-full max-w-[340px] flex-col gap-2 px-4 sm:px-0"
        >
          {toasts.map((toast) => {
            const palette =
              toast.tone === 'error'
                ? 'border-[#D92D20]/25 bg-[#FFF1F1] text-[#B42318]'
                : toast.tone === 'info'
                  ? 'border-[#1C64F2]/25 bg-[#EAF1FF] text-[#1652C7]'
                  : 'border-[#06865D]/30 bg-[#EEFFFA] text-[#056B4A]'
            return (
              <div
                key={toast.id}
                className={`admin-elevated-shadow flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-[13px] font-medium ${palette}`}
              >
                <span>{toast.message}</span>
                <button
                  type="button"
                  onClick={() => dismissToast(toast.id)}
                  aria-label="Tutup notifikasi"
                  className="text-[12px] font-semibold opacity-70 hover:opacity-100"
                >
                  Tutup
                </button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
