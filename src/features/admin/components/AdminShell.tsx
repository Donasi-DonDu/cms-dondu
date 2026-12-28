import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import type { LucideIcon } from 'lucide-react'
import {
  ArrowLeftRight,
  Bell,
  Box,
  ChevronsUpDown,
  Clock,
  Home,
  LogOut,
  Megaphone,
  Menu,
  MessageSquareText,
  Settings,
  Tag,
  TrendingUp,
  UserPlus,
  Users,
  Wallet,
  X,
} from 'lucide-react'

import '@/features/admin/styles/admin.css'

import { AdminBreadcrumb } from '@/features/admin/components/PageHeader'
import { AdminLogo } from '@/features/admin/components/AdminLogo'
import { CommandPaletteModal } from '@/features/admin/components/CommandPaletteModal'
import { useAdminSimulation } from '@/features/admin/data/adminSimulationStore'
import type { ViewDataState } from '@/features/admin/types/admin'
import { clearAdminSession } from '@/features/admin/utils/adminAuth'
import { getInitials } from '@/features/admin/utils/formatters'
import { logout } from '@/features/auth/api'
import { STORAGE_KEYS } from '@/shared/constants/storage'
import { getStoredRefreshToken } from '@/shared/lib/auth'

interface NavItemConfig {
  label: string
  to?: string
  icon: LucideIcon
  end?: boolean
  isActive?: (pathname: string, search: string) => boolean
  onClick?: () => void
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
  const location = useLocation()
  const {
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    profile,
    viewStateOverride,
    setViewStateOverride,
    toasts,
    dismissToast,
    pushToast,
  } = useAdminSimulation()

  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [commandOpen, setCommandOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [profileMenuSource, setProfileMenuSource] = useState<'header' | 'sidebar' | null>(null)
  const [logoutModalOpen, setLogoutModalOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  const mobileTriggerRef = useRef<HTMLButtonElement>(null)
  const notifWrapRef = useRef<HTMLDivElement>(null)
  const headerProfileWrapRef = useRef<HTMLDivElement>(null)
  const sidebarProfileWrapRef = useRef<HTMLDivElement>(null)

  const unreadNotifs = notifications.filter((n) => !n.read).length
  const adminInitials =
    profile.name === 'Admin Utama DonDu' ? 'AD' : getInitials(profile.name)
  const adminDisplayName =
    profile.name === 'Admin Utama DonDu' ? 'Administrator' : profile.name
  const adminRoleSubtitle =
    profile.roleLabel === 'Administrator Platform' ? 'Super Admin' : profile.roleLabel

  const navGroups: NavGroupConfig[] = useMemo(
    () => [
      {
        title: 'Menu Utama',
        items: [
          { label: 'Beranda', to: '/admin', icon: Home, end: true },
          { label: 'Manajemen Pengguna', to: '/admin/pengguna', icon: Users },
          { label: 'Verifikasi Penggalang', to: '/admin/penggalang-dana', icon: UserPlus },
          { label: 'Tinjau Kampanye', to: '/admin/campaign', icon: Megaphone },
          { label: 'Moderasi Donasi Barang', to: '/admin/barang/moderasi', icon: Box },
        ],
      },
      {
        title: 'Keuangan & Transparansi',
        items: [
          {
            label: 'Donasi Uang',
            to: '/admin/donasi-uang',
            icon: Wallet,
            isActive: (pathname, search) =>
              pathname === '/admin/donasi-uang' && !search.includes('tab=riwayat'),
          },
          { label: 'Pencairan Dana', to: '/admin/pencairan-dana', icon: ArrowLeftRight },
          { label: 'Monitoring & Transparansi', to: '/admin/transparansi', icon: TrendingUp },
          {
            label: 'Riwayat Pembayaran',
            to: '/admin/donasi-uang?tab=riwayat',
            icon: Clock,
            isActive: (pathname, search) =>
              pathname === '/admin/donasi-uang' && search.includes('tab=riwayat'),
          },
        ],
      },
      {
        title: 'Pengelolaan Platform',
        items: [
          { label: 'Master Data & Kategori', to: '/admin/barang/kategori', icon: Tag },
          {
            label: 'FAQ',
            icon: MessageSquareText,
            onClick: () => {
              setMobileNavOpen(false)
              pushToast('info', 'Halaman FAQ belum tersedia pada simulasi MVP ini.')
            },
          },
          { label: 'Notifikasi', to: '/admin/notifikasi', icon: Bell },
          { label: 'Pengaturan', to: '/admin/pengaturan', icon: Settings },
        ],
      },
    ],
    [pushToast],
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
        setProfileMenuSource(null)
        setLogoutModalOpen(false)
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [mobileNavOpen])

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node
      if (notifOpen && notifWrapRef.current && !notifWrapRef.current.contains(target)) {
        setNotifOpen(false)
      }
      if (
        profileMenuSource === 'header' &&
        headerProfileWrapRef.current &&
        !headerProfileWrapRef.current.contains(target)
      ) {
        setProfileMenuSource(null)
      }
      if (
        profileMenuSource === 'sidebar' &&
        sidebarProfileWrapRef.current &&
        !sidebarProfileWrapRef.current.contains(target)
      ) {
        setProfileMenuSource(null)
      }
    }
    document.addEventListener('mousedown', onPointerDown)
    return () => document.removeEventListener('mousedown', onPointerDown)
  }, [notifOpen, profileMenuSource])

  const handleLogout = async () => {
    // Ambil kredensial sebelum sesi lokal dibersihkan.
    const token = localStorage.getItem(STORAGE_KEYS.token)
    const refreshToken = getStoredRefreshToken()
    setLoggingOut(true)

    try {
      if (token) await logout(token, refreshToken)
    } catch {
      // Sesi tetap dibersihkan secara lokal.
    } finally {
      clearAdminSession()
      setLoggingOut(false)
      setLogoutModalOpen(false)
      navigate('/', {
        replace: true,
        state: { notice: 'Anda telah keluar dari Admin Dashboard DonDu.' },
      })
    }
  }

  const renderProfileMenu = (placement: 'header' | 'sidebar') => (
    <div
      role="menu"
      aria-label="Menu akun Admin"
      className={`admin-elevated-shadow z-50 w-[248px] overflow-hidden rounded-2xl border border-[#E6ECE9] bg-white ${
        placement === 'sidebar'
          ? 'absolute bottom-full left-3 right-3 mb-2 w-auto'
          : 'absolute right-0 mt-2'
      }`}
    >
      <div className="border-b border-[#F0F3F2] px-4 py-3">
        <p className="text-[13.5px] font-semibold text-[#111827]">{profile.name}</p>
        <p className="text-[12px] text-[#6B7280]">{profile.email} · Simulasi MVP</p>
      </div>

      <div className="py-1">
        <Link
          to="/admin/profil"
          onClick={() => {
            setProfileMenuSource(null)
            setMobileNavOpen(false)
          }}
          className="flex min-h-[38px] items-center px-4 text-[13.5px] text-[#111827] hover:bg-[#F6F8F7]"
        >
          Profil Admin
        </Link>
        <Link
          to="/admin/pengaturan"
          onClick={() => {
            setProfileMenuSource(null)
            setMobileNavOpen(false)
          }}
          className="flex min-h-[38px] items-center px-4 text-[13.5px] text-[#111827] hover:bg-[#F6F8F7]"
        >
          Pengaturan Sistem
        </Link>
        <Link
          to="/admin/log-aktivitas"
          onClick={() => {
            setProfileMenuSource(null)
            setMobileNavOpen(false)
          }}
          className="flex min-h-[38px] items-center px-4 text-[13.5px] text-[#111827] hover:bg-[#F6F8F7]"
        >
          Log Aktivitas
        </Link>
        <Link
          to="/"
          onClick={() => {
            setProfileMenuSource(null)
            setMobileNavOpen(false)
          }}
          className="flex min-h-[38px] items-center px-4 text-[13.5px] text-[#111827] hover:bg-[#F6F8F7]"
        >
          Situs Publik DonDu
        </Link>
      </div>

      <div className="border-t border-[#F0F3F2] px-4 py-3">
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
                  ? 'bg-[#EAF6F1] text-[#077651]'
                  : 'text-[#6B7280] hover:bg-[#F6F8F7]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-[#F0F3F2]">
        <button
          type="button"
          onClick={() => {
            setProfileMenuSource(null)
            setMobileNavOpen(false)
            setLogoutModalOpen(true)
          }}
          className="flex min-h-[42px] w-full items-center gap-2 px-4 text-left text-[13.5px] font-medium text-[#D92D20] hover:bg-[#FFF1F1]"
        >
          <LogOut size={15} strokeWidth={1.9} aria-hidden="true" />
          Keluar
        </button>
      </div>
    </div>
  )

  const renderNavContent = (isMobileSheet = false) => (
    <div className="admin-sidebar flex h-full flex-col">
      <div className="flex h-[68px] shrink-0 items-center justify-between border-b border-white/10 px-5">
        <Link
          to="/admin"
          aria-label="Beranda Admin DonDu"
          onClick={() => setMobileNavOpen(false)}
          className="rounded-lg py-1"
        >
          <AdminLogo onDark />
        </Link>

        {isMobileSheet && (
          <button
            type="button"
            onClick={() => {
              setMobileNavOpen(false)
              mobileTriggerRef.current?.focus()
            }}
            aria-label="Tutup menu navigasi"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-white/75 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X size={18} strokeWidth={2} aria-hidden="true" />
          </button>
        )}
      </div>

      <nav
        aria-label="Navigasi Admin DonDu"
        className="admin-sidebar-scroll flex-1 space-y-6 overflow-y-auto px-3 py-5"
      >
        {navGroups.map((group) => (
          <div key={group.title}>
            <p className="admin-sidebar-eyebrow mb-2 px-3">{group.title}</p>
            <ul className="space-y-1">
              {group.items.map((item) => {
                if (!item.to) {
                  return (
                    <li key={item.label}>
                      <button
                        type="button"
                        onClick={item.onClick}
                        className="admin-nav-item w-full text-left"
                      >
                        <item.icon
                          size={18}
                          strokeWidth={1.75}
                          aria-hidden="true"
                          className="shrink-0 opacity-90"
                        />
                        <span className="truncate">{item.label}</span>
                      </button>
                    </li>
                  )
                }

                if (item.isActive) {
                  const active = item.isActive(location.pathname, location.search)
                  return (
                    <li key={item.label}>
                      <Link
                        to={item.to}
                        onClick={() => setMobileNavOpen(false)}
                        aria-current={active ? 'page' : undefined}
                        className={`admin-nav-item ${active ? 'admin-nav-item--active' : ''}`}
                      >
                        <item.icon
                          size={18}
                          strokeWidth={active ? 2 : 1.75}
                          aria-hidden="true"
                          className="shrink-0"
                        />
                        <span className="truncate">{item.label}</span>
                      </Link>
                    </li>
                  )
                }

                return (
                  <li key={item.label}>
                    <NavLink
                      to={item.to}
                      end={item.end}
                      onClick={() => setMobileNavOpen(false)}
                      className={({ isActive }) =>
                        `admin-nav-item ${isActive ? 'admin-nav-item--active' : ''}`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <item.icon
                            size={18}
                            strokeWidth={isActive ? 2 : 1.75}
                            aria-hidden="true"
                            className="shrink-0"
                          />
                          <span className="truncate">{item.label}</span>
                        </>
                      )}
                    </NavLink>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div
        ref={!isMobileSheet ? sidebarProfileWrapRef : undefined}
        className="relative shrink-0 border-t border-white/10 p-3"
      >
        <button
          type="button"
          onClick={() => {
            setProfileMenuSource((prev) => (prev === 'sidebar' ? null : 'sidebar'))
            setNotifOpen(false)
          }}
          aria-expanded={profileMenuSource === 'sidebar'}
          aria-label="Menu akun Administrator"
          className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors hover:bg-white/8"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[12px] font-bold text-[#083D2C]">
            {adminInitials}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13px] font-semibold leading-tight text-white">
              {adminDisplayName}
            </span>
            <span className="block truncate text-[11.5px] leading-tight text-white/65">
              {adminRoleSubtitle}
            </span>
          </span>
          <ChevronsUpDown
            size={15}
            strokeWidth={1.8}
            aria-hidden="true"
            className="shrink-0 text-white/60"
          />
        </button>

        {!isMobileSheet && profileMenuSource === 'sidebar' && renderProfileMenu('sidebar')}
      </div>
    </div>
  )

  return (
    <div className="admin-root flex min-h-svh w-full bg-[#F6F8F7] text-[#111827]">
      <aside className="hidden w-[250px] shrink-0 lg:sticky lg:top-0 lg:block lg:h-svh">
        {renderNavContent()}
      </aside>

      {mobileNavOpen && (
        <div className="fixed inset-0 z-[75] flex lg:hidden">
          <div
            className="absolute inset-0 bg-black/45"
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
            className="relative z-10 h-full w-[268px] max-w-[85vw] shadow-2xl"
          >
            {renderNavContent(true)}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 border-b border-[#E6ECE9] bg-white">
          <div className="mx-auto flex h-[64px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-7">
            <div className="flex min-w-0 items-center gap-3">
              <button
                ref={mobileTriggerRef}
                type="button"
                onClick={() => setMobileNavOpen(true)}
                aria-expanded={mobileNavOpen}
                aria-label="Buka menu navigasi Admin"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E6ECE9] text-[#374151] hover:bg-[#F6F8F7] lg:hidden"
              >
                <Menu size={18} strokeWidth={2} aria-hidden="true" />
              </button>

              <div className="min-w-0">
                <AdminBreadcrumb />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div ref={notifWrapRef} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen((prev) => !prev)
                    setProfileMenuSource(null)
                  }}
                  aria-expanded={notifOpen}
                  aria-label={`Notifikasi Admin (${unreadNotifs} belum dibaca)`}
                  className="relative flex h-9 w-9 items-center justify-center rounded-full text-[#374151] transition-colors hover:bg-[#F3F6F4] hover:text-[#111827]"
                  title="Notifikasi"
                >
                  <Bell size={19} strokeWidth={1.85} aria-hidden="true" />
                  {unreadNotifs > 0 && (
                    <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#EF4444] ring-2 ring-white" />
                  )}
                </button>

                {notifOpen && (
                  <div
                    role="region"
                    aria-label="Daftar notifikasi terbaru"
                    className="admin-elevated-shadow absolute right-0 mt-2 w-[324px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-[#E6ECE9] bg-white"
                  >
                    <div className="flex items-center justify-between border-b border-[#F0F3F2] px-4 py-3">
                      <span className="text-[13.5px] font-semibold text-[#111827]">
                        Notifikasi ({unreadNotifs} belum dibaca)
                      </span>
                      {unreadNotifs > 0 && (
                        <button
                          type="button"
                          onClick={markAllNotificationsRead}
                          className="text-[12.5px] font-medium text-[#087E57] hover:underline"
                        >
                          Tandai dibaca
                        </button>
                      )}
                    </div>
                    <ul className="admin-scroll max-h-[280px] overflow-y-auto">
                      {notifications.slice(0, 5).map((item) => (
                        <li key={item.id} className="border-b border-[#F0F3F2] last:border-0">
                          <button
                            type="button"
                            onClick={() => {
                              markNotificationRead(item.id)
                              setNotifOpen(false)
                              navigate(item.targetRoute)
                            }}
                            className="w-full px-4 py-3 text-left hover:bg-[#F6F8F7]"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-[13px] font-medium text-[#111827]">
                                {item.title}
                              </span>
                              {!item.read && (
                                <span
                                  aria-label="Belum dibaca"
                                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#087E57]"
                                />
                              )}
                            </div>
                            <p className="mt-0.5 line-clamp-2 text-[12.5px] text-[#6B7280]">
                              {item.detail}
                            </p>
                          </button>
                        </li>
                      ))}
                    </ul>
                    <Link
                      to="/admin/notifikasi"
                      onClick={() => setNotifOpen(false)}
                      className="block border-t border-[#F0F3F2] bg-[#F6F8F7] px-4 py-2.5 text-center text-[12.5px] font-medium text-[#087E57] hover:underline"
                    >
                      Lihat semua notifikasi
                    </Link>
                  </div>
                )}
              </div>

              <div ref={headerProfileWrapRef} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setProfileMenuSource((prev) => (prev === 'header' ? null : 'header'))
                    setNotifOpen(false)
                  }}
                  aria-expanded={profileMenuSource === 'header'}
                  aria-label="Menu profil Admin"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EAF6F1] text-[12px] font-bold text-[#087E57] transition-colors hover:bg-[#D8EFE5]"
                >
                  {adminInitials}
                </button>

                {profileMenuSource === 'header' && renderProfileMenu('header')}
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-7">
          {actions}
          {children}
          <p className="mt-6 text-[11px] text-[#9CA3AF]">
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
            <h2 className="text-[18px] font-semibold text-[#111827]">
              Keluar dari Admin Dashboard?
            </h2>
            <p className="mt-1.5 text-[13.5px] text-[#6B7280]">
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
