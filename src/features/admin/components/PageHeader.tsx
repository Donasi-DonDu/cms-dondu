import { Link, useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'

/** Label rute Admin, dipakai untuk merangkai breadcrumb dari URL. */
const ROUTE_LABELS: Array<{ match: string; label: string }> = [
  { match: '/admin/penggalang-dana', label: 'Verifikasi Penggalang Dana' },
  { match: '/admin/barang/moderasi', label: 'Moderasi Donasi Barang' },
  { match: '/admin/barang/kategori', label: 'Kelola Kategori' },
  { match: '/admin/barang', label: 'Daftar Donasi Barang' },
  { match: '/admin/permintaan-barang', label: 'Permintaan Barang' },
  { match: '/admin/campaign', label: 'Verifikasi Campaign' },
  { match: '/admin/pengguna', label: 'Kelola Pengguna' },
  { match: '/admin/donasi-uang', label: 'Transaksi Donasi Uang' },
  { match: '/admin/pencairan-dana', label: 'Pencairan Dana' },
  { match: '/admin/laporan-pengguna', label: 'Laporan Pengguna' },
  { match: '/admin/transparansi', label: 'Laporan dan Transparansi' },
  { match: '/admin/notifikasi', label: 'Notifikasi Admin' },
  { match: '/admin/log-aktivitas', label: 'Log Aktivitas' },
  { match: '/admin/pengaturan', label: 'Pengaturan Sistem' },
  { match: '/admin/profil', label: 'Profil Admin' },
  { match: '/admin', label: 'Dashboard' },
]

function labelForPath(pathname: string): string {
  const found = ROUTE_LABELS.find((item) =>
    item.match === '/admin' ? pathname === '/admin' : pathname.startsWith(item.match),
  )
  return found?.label ?? 'Dashboard'
}

/**
 * Breadcrumb di topbar: Admin / Halaman aktif.
 * Terpisah dari judul halaman agar tidak ada teks ganda di layar.
 */
export function AdminBreadcrumb() {
  const location = useLocation()
  const current = labelForPath(location.pathname)

  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="flex flex-wrap items-center gap-1.5 text-[13px]">
        <li className="flex items-center gap-1.5">
          <Link to="/admin" className="text-[#616161] hover:text-[#06865D] hover:underline">
            Admin
          </Link>
          <span aria-hidden="true" className="text-[#616161]">
            /
          </span>
        </li>
        <li aria-current="page" className="truncate font-semibold text-black">
          {current}
        </li>
      </ol>
    </nav>
  )
}

/**
 * Header halaman Admin: judul, keterangan, dan aksi utama.
 * Satu tempat untuk seluruh halaman agar ukuran judul dan jarak antar blok konsisten.
 */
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
    <header className="mb-6 flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-[25px] font-bold leading-tight tracking-[-0.02em] text-black">
          {title}
        </h1>
        {description && (
          <p className="mt-1.5 max-w-[76ch] text-[14px] leading-relaxed text-[#616161]">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  )
}
