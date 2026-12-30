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
  { match: '/admin/riwayat-pembayaran', group: 'Keuangan & Transparansi', label: 'Riwayat Pembayaran' },
  { match: '/admin/pencairan-dana', group: 'Keuangan & Transparansi', label: 'Pencairan Dana' },
  { match: '/admin/laporan-pengguna', group: 'Menu Utama', label: 'Laporan Pengguna' },
  { match: '/admin/transparansi', group: 'Keuangan & Transparansi', label: 'Monitoring & Transparansi' },
  { match: '/admin/faq', group: 'Pengelolaan Platform', label: 'FAQ' },
  { match: '/admin/notifikasi', group: 'Pengelolaan Platform', label: 'Notifikasi' },
  { match: '/admin/log-aktivitas', group: 'Pengelolaan Platform', label: 'Log Aktivitas' },
  { match: '/admin/pengaturan', group: 'Pengelolaan Platform', label: 'Pengaturan' },
  { match: '/admin/profil', group: 'Pengelolaan Platform', label: 'Profil Admin' },
  { match: '/admin', group: 'Menu Utama', label: 'Beranda' },
]

function metaForLocation(pathname: string): { group: string; label: string } {
  const found = ROUTE_META.find((item) =>
    item.match === '/admin' ? pathname === '/admin' : pathname.startsWith(item.match),
  )
  return found ? { group: found.group, label: found.label } : { group: 'Menu Utama', label: 'Beranda' }
}

export function AdminBreadcrumb() {
  const location = useLocation()
  const current = metaForLocation(location.pathname)

  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="flex flex-wrap items-center gap-1.5 text-[12.5px] leading-5">
        <li className="hidden items-center gap-1.5 min-[540px]:flex">
          <Link to="/admin" className="font-normal text-[#64746C] transition-colors hover:text-[#087F5A]">
            Admin
          </Link>
          <ChevronRight size={13} strokeWidth={2} aria-hidden="true" className="text-[#8A9891]" />
        </li>
        <li className="hidden items-center gap-1.5 min-[540px]:flex">
          <span className="text-[#64746C]">{current.group}</span>
          <ChevronRight size={13} strokeWidth={2} aria-hidden="true" className="text-[#8A9891]" />
        </li>
        <li aria-current="page" className="truncate font-semibold text-[#183D30]">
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
        <h1 className="text-[24px] font-bold leading-[30px] tracking-[-0.02em] text-[#183D30]">
          {title}
        </h1>
        {description && (
          <p className="mt-1 max-w-[76ch] text-[13px] leading-[20px] text-[#5F6F67]">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  )
}
