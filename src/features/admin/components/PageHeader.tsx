import { Link, useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'
import { ChevronRight } from 'lucide-react'

const ROUTE_META: Array<{ match: string; group: string; label: string }> = [
  { match: '/admin/penggalang-dana', group: 'Menu Utama', label: 'Verifikasi Penggalang' },
  { match: '/admin/barang/moderasi', group: 'Menu Utama', label: 'Moderasi Donasi Barang' },
  { match: '/admin/barang/kategori', group: 'Pengelolaan Platform', label: 'Master Data & Kategori' },
  { match: '/admin/barang', group: 'Menu Utama', label: 'Daftar Donasi Barang' },
  { match: '/admin/permintaan-barang', group: 'Menu Utama', label: 'Permintaan Barang' },
  { match: '/admin/campaign', group: 'Menu Utama', label: 'Tinjau Kampanye' },
  { match: '/admin/pengguna', group: 'Menu Utama', label: 'Manajemen Pengguna' },
  { match: '/admin/donasi-uang', group: 'Keuangan & Transparansi', label: 'Donasi Uang' },
  { match: '/admin/pencairan-dana', group: 'Keuangan & Transparansi', label: 'Pencairan Dana' },
  { match: '/admin/laporan-pengguna', group: 'Menu Utama', label: 'Laporan Pengguna' },
  { match: '/admin/transparansi', group: 'Keuangan & Transparansi', label: 'Monitoring & Transparansi' },
  { match: '/admin/notifikasi', group: 'Pengelolaan Platform', label: 'Notifikasi' },
  { match: '/admin/log-aktivitas', group: 'Pengelolaan Platform', label: 'Log Aktivitas' },
  { match: '/admin/pengaturan', group: 'Pengelolaan Platform', label: 'Pengaturan' },
  { match: '/admin/profil', group: 'Pengelolaan Platform', label: 'Profil Admin' },
  { match: '/admin', group: 'Menu Utama', label: 'Beranda' },
]

function metaForLocation(pathname: string, search: string): { group: string; label: string } {
  if (pathname.startsWith('/admin/donasi-uang') && search.includes('tab=riwayat')) {
    return { group: 'Keuangan & Transparansi', label: 'Riwayat Pembayaran' }
  }
  const found = ROUTE_META.find((item) =>
    item.match === '/admin' ? pathname === '/admin' : pathname.startsWith(item.match),
  )
  return found ? { group: found.group, label: found.label } : { group: 'Menu Utama', label: 'Beranda' }
}

export function AdminBreadcrumb() {
  const location = useLocation()
  const current = metaForLocation(location.pathname, location.search)

  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="flex flex-wrap items-center gap-1.5 text-[13.5px]">
        <li className="flex items-center gap-1.5">
          <Link to="/admin" className="font-normal text-[#6B7280] transition-colors hover:text-[#087E57]">
            {current.group}
          </Link>
          <ChevronRight size={14} strokeWidth={2} aria-hidden="true" className="text-[#9CA3AF]" />
        </li>
        <li aria-current="page" className="truncate font-semibold text-[#111827]">
          {current.label}
        </li>
      </ol>
    </nav>
  )
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string
  description?: string
  actions?: ReactNode
}) {
  return (
    <header className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-[26px] font-bold leading-tight tracking-[-0.02em] text-[#111827]">
          {title}
        </h1>
        {description && (
          <p className="mt-1 max-w-[76ch] text-[13.5px] leading-relaxed text-[#6B7280]">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  )
}
