import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import type { LucideIcon } from 'lucide-react'
import {
  ArrowLeftRight,
  Bell,
  ClipboardCheck,
  Flag,
  History,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Package,
  Receipt,
  Scale,
  Search,
  Settings,
  Tags,
  UserCheck,
  UserRound,
  Users,
  Wallet,
} from 'lucide-react'

import '@/features/admin/styles/admin.css'

import { AdminBreadcrumb } from '@/features/admin/components/PageHeader'
import { AdminLogo } from '@/features/admin/components/AdminLogo'
import { CommandPaletteModal } from '@/features/admin/components/CommandPaletteModal'
import { useAdminSimulation } from '@/features/admin/data/adminSimulationStore'
import type { ViewDataState } from '@/features/admin/types/admin'
import { clearAdminSession } from '@/features/admin/utils/adminAuth'
import { logout } from '@/features/auth/api'
import { STORAGE_KEYS } from '@/shared/constants/storage'
import { getStoredRefreshToken } from '@/shared/lib/auth'

interface NavItemConfig {
  label: string
  to: string
  icon: LucideIcon
  badgeCount?: number
  end?: boolean
}

interface NavGroupConfig {
  title: string
  items: NavItemConfig[]
}

const STATE_OPTIONS: Array<{ value: ViewDataState; label: string }> = [
  { value: 'normal', label: 'Normal' },
  { value: 'loading', label: 'Memuat' },
  { value: 'empty', label: 'Kosong' },
  { value: 'error', label: 'Gagal' },
]

export function AdminShell({
  title,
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
    goodsRequests,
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
  const [loggingOut, setLoggingOut] = useState(false)

  const mobileTriggerRef = useRef<HTMLButtonElement>(null)
  const notifWrapRef = useRef<HTMLDivElement>(null)
  const profileWrapRef = useRef<HTMLDivElement>(null)

  const pendingGoods = goods.filter((g) => g.status === 'Pending').length
  const pendingApps = fundraiserApps.filter((a) => a.status === 'Pending').length
  const pendingCampaigns = campaigns.filter((c) => c.status === 'Pending').length
  const pendingWithdrawals = withdrawals.filter((w) => w.status === 'Pending').length
  const openReports = reports.filter((r) => r.status === 'Pending' || r.status === 'In Review').length
  const openDisputes = goodsRequests.filter((r) => r.status === 'Disputed').length
  const unreadNotifs = notifications.filter((n) => !n.read).length

  const navGroups: NavGroupConfig[] = useMemo(
    () => [
      {
        title: 'Menu Utama',
        items: [
          { label: 'Dashboard', to: '/admin', icon: LayoutDashboard, end: true },
          { label: 'Kelola Pengguna', to: '/admin/pengguna', icon: Users },
          {
            label: 'Verifikasi Penggalang Dana',
            to: '/admin/penggalang-dana',
            icon: UserCheck,
            badgeCount: pendingApps,
          },
          {
            label: 'Verifikasi Campaign',
            to: '/admin/campaign',
            icon: Megaphone,
            badgeCount: pendingCampaigns,
          },
          {
            label: 'Moderasi Donasi Barang',
            to: '/admin/barang/moderasi',
            icon: ClipboardCheck,
            badgeCount: pendingGoods,
          },
          { label: 'Daftar Donasi Barang', to: '/admin/barang', icon: Package, end: true },
          {
            label: 'Permintaan Barang',
            to: '/admin/permintaan-barang',
            icon: ArrowLeftRight,
            badgeCount: openDisputes,
          },
          { label: 'Kelola Kategori', to: '/admin/barang/kategori', icon: Tags },
          { label: 'Transaksi Donasi Uang', to: '/admin/donasi-uang', icon: Receipt },
          {
            label: 'Pencairan Dana',
            to: '/admin/pencairan-dana',
            icon: Wallet,
            badgeCount: pendingWithdrawals,
          },
          {
            label: 'Laporan Pengguna',
            to: '/admin/laporan-pengguna',
            icon: Flag,
            badgeCount: openReports,
          },
          { label: 'Laporan dan Transparansi', to: '/admin/transparansi', icon: Scale },
        ],
      },
      {
        title: 'Menu Pengaturan',
        items: [
          {
            label: 'Notifikasi Admin',
            to: '/admin/notifikasi',
            icon: Bell,
            badgeCount: unreadNotifs,
          },
          { label: 'Profil Admin', to: '/admin/profil', icon: UserRound },
          { label: 'Pengaturan Sistem', to: '/admin/pengaturan', icon: Settings },
          { label: 'Log Aktivitas', to: '/admin/log-aktivitas', icon: History },
        ],
      },
    ],
    [
      pendingApps,
      pendingCampaigns,
      pendingGoods,
      openDisputes,
      pendingWithdrawals,
      openReports,
      unreadNotifs,
    ],
  )

  useEffect(() => {
    document.title = `${title} · Admin DonDu`
  }, [title])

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
      if (profileOpen && profileWrapRef.current && !profileWrapRef.current.contains(e.target as Node)) {
        setProfileOpen(false)
      }
    }
    document.addEventListener('mousedown', onPointerDown)
    return () => document.removeEventListener('mousedown', onPointerDown)
  }, [notifOpen, profileOpen])

  const handleLogout = async () => {
    // Ambil kredensial sebelum sesi lokal dibersihkan.
    const token = localStorage.getItem(STORAGE_KEYS.token)
    const refreshToken = getStoredRefreshToken()
    setLoggingOut(true)

    try {
      // Cabut access (dan refresh) token di backend, sama seperti keluar
      // dari pengaturan akun. Kegagalan jaringan tidak menghalangi keluar.
      if (token) await logout(token, refreshToken)
    } catch {
      // Sesi tetap dibersihkan secara lokal.
    } finally {
      clearAdminSession()
      setLoggingOut(false)
      setLogoutModalOpen(false)
      navigate('/login', {
        replace: true,
        state: { notice: 'Anda telah keluar dari Admin Dashboard DonDu.' },
      })
    }
  }

  const renderNavContent = (isMobileSheet = false) => (
    <div className="flex h-full flex-col bg-white">
      <div className="flex h-[64px] items-center justify-between px-5">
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
            className="admin-btn admin-btn--sm admin-btn--quiet"
          >
            Tutup
          </button>
        )}
      </div>

      <nav
        aria-label="Navigasi Admin DonDu"
        className="admin-scroll flex-1 space-y-6 overflow-y-auto px-3 pb-6 pt-2"
      >
        {navGroups.map((group) => (
          <div key={group.title}>
            <p className="admin-eyebrow mb-2 px-3">{group.title}</p>
            <ul className="space-y-0.5">
              {group.items.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileNavOpen(false)}
                    className={({ isActive }) =>
                      `admin-nav-item ${isActive ? 'admin-nav-item--active' : ''}`
                    }
                  >
                    <item.icon
                      size={17}
                      strokeWidth={1.9}
                      aria-hidden="true"
                      className="shrink-0"
                    />
                    <span className="truncate">{item.label}</span>
                    {typeof item.badgeCount === 'number' && item.badgeCount > 0 && (
                      <span
                        className="admin-nav-badge"
                        aria-label={`${item.badgeCount} item menunggu tindakan`}
                      >
                        {item.badgeCount}
                      </span>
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
    <div className="admin-root flex min-h-svh w-full bg-[#F6F6F6] text-black">
      <aside className="hidden w-[252px] shrink-0 border-r border-[#E6E6E6] bg-white lg:sticky lg:top-0 lg:block lg:h-svh">
        {renderNavContent()}
      </aside>

      {mobileNavOpen && (
        <div className="fixed inset-0 z-[75] flex lg:hidden">
          <div
            className="absolute inset-0 bg-black/40"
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
            className="relative z-10 h-full w-[276px] max-w-[86vw] border-r border-[#E6E6E6] bg-white"
          >
            {renderNavContent(true)}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 border-b border-[#E6E6E6] bg-white">
          <div className="mx-auto flex h-[64px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                ref={mobileTriggerRef}
                type="button"
                onClick={() => setMobileNavOpen(true)}
                aria-expanded={mobileNavOpen}
                aria-label="Buka menu navigasi Admin"
                className="admin-btn admin-btn--sm admin-btn--quiet lg:hidden"
              >
                Menu
              </button>

              <div className="hidden min-w-0 lg:block">
                <AdminBreadcrumb />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCommandOpen(true)}
                aria-label="Buka pencarian cepat (Ctrl+K)"
                className="admin-icon-btn"
                title="Cari (Ctrl+K)"
              >
                <Search size={18} strokeWidth={1.9} aria-hidden="true" />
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
                  className="admin-icon-btn relative"
                  title="Notifikasi"
                >
                  <Bell size={18} strokeWidth={1.9} aria-hidden="true" />
                  {unreadNotifs > 0 && (
                    <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#D92D20]" />
                  )}
                </button>

                {notifOpen && (
                  <div
                    role="region"
                    aria-label="Daftar notifikasi terbaru"
                    className="admin-elevated-shadow absolute right-0 mt-2 w-[324px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl bg-white"
                  >
                    <div className="flex items-center justify-between border-b border-[#F0F0F0] px-4 py-3">
                      <span className="text-[13.5px] font-semibold text-black">
                        Notifikasi ({unreadNotifs} belum dibaca)
                      </span>
                      {unreadNotifs > 0 && (
                        <button
                          type="button"
                          onClick={markAllNotificationsRead}
                          className="text-[12.5px] font-medium text-[#06865D] hover:underline"
                        >
                          Tandai dibaca
                        </button>
                      )}
                    </div>
                    <ul className="admin-scroll max-h-[280px] overflow-y-auto">
                      {notifications.slice(0, 5).map((item) => (
                        <li key={item.id} className="border-b border-[#F0F0F0] last:border-0">
                          <button
                            type="button"
                            onClick={() => {
                              markNotificationRead(item.id)
                              setNotifOpen(false)
                              navigate(item.targetRoute)
                            }}
                            className="w-full px-4 py-3 text-left hover:bg-[#FAFAFA]"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-[13px] font-medium text-black">
                                {item.title}
                              </span>
                              {!item.read && (
                                <span
                                  aria-label="Belum dibaca"
                                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#06865D]"
                                />
                              )}
                            </div>
                            <p className="mt-0.5 line-clamp-2 text-[12.5px] text-[#616161]">
                              {item.detail}
                            </p>
                          </button>
                        </li>
                      ))}
                    </ul>
                    <Link
                      to="/admin/notifikasi"
                      onClick={() => setNotifOpen(false)}
                      className="block border-t border-[#F0F0F0] bg-[#FAFAFA] px-4 py-2.5 text-center text-[12.5px] font-medium text-[#06865D] hover:underline"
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
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-[#06865D] text-[13px] font-semibold text-white hover:bg-[#056B4A]"
                >
                  AD
                </button>

                {profileOpen && (
                  <div
                    role="menu"
                    aria-label="Menu akun Admin"
                    className="admin-elevated-shadow absolute right-0 mt-2 w-[248px] overflow-hidden rounded-2xl bg-white"
                  >
                    <div className="border-b border-[#F0F0F0] px-4 py-3">
                      <p className="text-[13.5px] font-semibold text-black">{profile.name}</p>
                      <p className="text-[12px] text-[#616161]">
                        {profile.email} · Simulasi MVP
                      </p>
                    </div>

                    <div className="py-1">
                      <Link
                        to="/admin/profil"
                        onClick={() => setProfileOpen(false)}
                        className="flex min-h-[38px] items-center px-4 text-[13.5px] text-black hover:bg-[#FAFAFA]"
                      >
                        Profil Admin
                      </Link>
                      <Link
                        to="/admin/pengaturan"
                        onClick={() => setProfileOpen(false)}
                        className="flex min-h-[38px] items-center px-4 text-[13.5px] text-black hover:bg-[#FAFAFA]"
                      >
                        Pengaturan Sistem
                      </Link>
                      <Link
                        to="/admin/log-aktivitas"
                        onClick={() => setProfileOpen(false)}
                        className="flex min-h-[38px] items-center px-4 text-[13.5px] text-black hover:bg-[#FAFAFA]"
                      >
                        Log Aktivitas
                      </Link>
                      <Link
                        to="/"
                        onClick={() => setProfileOpen(false)}
                        className="flex min-h-[38px] items-center px-4 text-[13.5px] text-black hover:bg-[#FAFAFA]"
                      >
                        Situs Publik DonDu
                      </Link>
                    </div>

                    <div className="border-t border-[#F0F0F0] px-4 py-3">
                      <p className="admin-eyebrow mb-2">Pratinjau State Data</p>
                      <div className="grid grid-cols-2 gap-1.5">
                        {STATE_OPTIONS.map((opt) => (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => setViewStateOverride(opt.value)}
                            aria-pressed={viewStateOverride === opt.value}
                            className={`rounded-lg px-2 py-1.5 text-[12px] font-medium ${
                              viewStateOverride === opt.value
                                ? 'bg-[#EDF9F6] text-[#056B4A]'
                                : 'text-[#616161] hover:bg-[#F6F6F6]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="border-t border-[#F0F0F0]">
                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false)
                          setLogoutModalOpen(true)
                        }}
                        className="flex min-h-[42px] w-full items-center gap-2 px-4 text-left text-[13.5px] font-medium text-[#D92D20] hover:bg-[#FFF1F1]"
                      >
                        <LogOut size={15} strokeWidth={1.9} aria-hidden="true" />
                        Keluar
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {actions}
          {children}
          <p className="mt-8 border-t border-[#E6E6E6] pt-4 text-[11.5px] text-[#616161]">
            Data simulasi MVP: seluruh angka berasal dari store simulasi, bukan data produksi.
          </p>
        </main>
      </div>

      <CommandPaletteModal isOpen={commandOpen} onClose={() => setCommandOpen(false)} />

      {logoutModalOpen && (
        <div className="fixed inset-0 z-[85] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setLogoutModalOpen(false)}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Konfirmasi keluar dari Admin"
            className="admin-elevated-shadow relative z-10 w-full max-w-[400px] rounded-2xl bg-white p-6"
          >
            <h2 className="text-[18px] font-semibold text-black">Keluar dari Admin Dashboard?</h2>
            <p className="mt-1.5 text-[13.5px] text-[#616161]">
              Sesi Administrator akan diakhiri. Anda dapat masuk kembali kapan saja.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setLogoutModalOpen(false)}
                disabled={loggingOut}
                className="admin-btn admin-btn--quiet"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                aria-busy={loggingOut}
                className="admin-btn admin-btn--danger"
              >
                {loggingOut ? 'Keluar...' : 'Keluar'}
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
                ? 'border-[#F1BBB7] bg-[#FFF1F1] text-[#B42318]'
                : toast.tone === 'info'
                  ? 'border-[#C7D7FE] bg-[#EAF1FF] text-[#1652C7]'
                  : 'border-[#B8EBD9] bg-[#EEFFFA] text-[#056B4A]'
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
