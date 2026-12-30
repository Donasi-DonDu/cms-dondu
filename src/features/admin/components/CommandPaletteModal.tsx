import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'

import { useAdminSimulation } from '@/features/admin/data/adminSimulationStore'

interface CommandEntry {
  id: string
  group: string
  label: string
  meta: string
  route: string
}

const ROUTE_COMMANDS: CommandEntry[] = [
  { id: 'nav-dash', group: 'Halaman', label: 'Dashboard', meta: 'Ringkasan aktivitas & antrean prioritas', route: '/admin' },
  { id: 'nav-users', group: 'Halaman', label: 'Kelola Pengguna', meta: 'Daftar akun, detail, aktif/nonaktif/blokir', route: '/admin/pengguna' },
  { id: 'nav-fnd', group: 'Halaman', label: 'Verifikasi Penggalang Dana', meta: 'Periksa KTP, wajah, dan rekening penggalang', route: '/admin/penggalang-dana' },
  { id: 'nav-cmp', group: 'Halaman', label: 'Verifikasi Campaign', meta: 'Setujui, revisi, atau tolak penggalangan dana', route: '/admin/campaign' },
  { id: 'nav-mod', group: 'Halaman', label: 'Moderasi Donasi Barang', meta: 'Antrean unggahan menunggu pemeriksaan', route: '/admin/barang/moderasi' },
  { id: 'nav-goods', group: 'Halaman', label: 'Daftar Donasi Barang', meta: 'Barang terpublikasi & permintaan masuk', route: '/admin/barang' },
  { id: 'nav-req', group: 'Halaman', label: 'Permintaan Barang', meta: 'Monitoring penyerahan & penanganan sengketa', route: '/admin/permintaan-barang' },
  { id: 'nav-cat', group: 'Halaman', label: 'Kelola Kategori', meta: 'Kategori campaign dan kategori barang', route: '/admin/barang/kategori' },
  { id: 'nav-money', group: 'Halaman', label: 'Transaksi Donasi Uang', meta: 'Pembayaran Midtrans & riwayat webhook', route: '/admin/donasi-uang' },
  { id: 'nav-paylog', group: 'Halaman', label: 'Riwayat Pembayaran', meta: 'Log callback payment gateway', route: '/admin/riwayat-pembayaran' },
  { id: 'nav-wdr', group: 'Halaman', label: 'Pencairan Dana', meta: 'Verifikasi pengajuan & bukti transfer', route: '/admin/pencairan-dana' },
  { id: 'nav-rpt', group: 'Halaman', label: 'Laporan Pengguna', meta: 'Penanganan laporan dan pengaduan pengguna', route: '/admin/laporan-pengguna' },
  { id: 'nav-trs', group: 'Halaman', label: 'Laporan dan Transparansi', meta: 'Laporan penggunaan dana & penyaluran barang', route: '/admin/transparansi' },
  { id: 'nav-faq', group: 'Halaman', label: 'FAQ', meta: 'Kelola pertanyaan umum DonDu', route: '/admin/faq' },
  { id: 'nav-ntf', group: 'Halaman', label: 'Notifikasi Admin', meta: 'Pusat peringatan tindakan', route: '/admin/notifikasi' },
  { id: 'nav-prf', group: 'Halaman', label: 'Profil Admin', meta: 'Data diri, kata sandi, riwayat aktivitas', route: '/admin/profil' },
  { id: 'nav-cfg', group: 'Halaman', label: 'Pengaturan Sistem', meta: 'Info platform, kebijakan, keamanan & koneksi', route: '/admin/pengaturan' },
  { id: 'nav-log', group: 'Halaman', label: 'Log Aktivitas', meta: 'Audit trail tindakan Admin', route: '/admin/log-aktivitas' },
]

export function CommandPaletteModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean
  onClose: () => void
}) {
  const navigate = useNavigate()
  const { goods, campaigns, users, reports, withdrawals, fundraiserApps } = useAdminSimulation()
  const [query, setQuery] = useState('')

  const handleClose = () => {
    setQuery('')
    onClose()
  }

  useEffect(() => {
    if (!isOpen) return
    // Simpan pemicu pembuka agar fokus kembali setelah palet ditutup.
    const opener = document.activeElement as HTMLElement | null
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setQuery('')
        onClose()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      opener?.focus?.()
    }
  }, [isOpen, onClose])

  const entries = useMemo(() => {
    const liveRecords: CommandEntry[] = [
      ...goods.map((g) => ({
        id: g.id,
        group: 'Barang',
        label: `${g.id} · ${g.name}`,
        meta: `${g.status} · ${g.donorName}`,
        route: g.status === 'Pending' ? '/admin/barang/moderasi' : '/admin/barang',
      })),
      ...campaigns.map((c) => ({
        id: c.id,
        group: 'Campaign',
        label: `${c.id} · ${c.title}`,
        meta: `${c.status} · ${c.fundraiserName}`,
        route: '/admin/campaign',
      })),
      ...fundraiserApps.map((f) => ({
        id: f.id,
        group: 'Penggalang',
        label: `${f.id} · ${f.applicantName}`,
        meta: `${f.status} · ${f.organizationType}`,
        route: '/admin/penggalang-dana',
      })),
      ...users.map((u) => ({
        id: u.id,
        group: 'Pengguna',
        label: u.name,
        meta: `${u.email} · ${u.status}`,
        route: '/admin/pengguna',
      })),
      ...withdrawals.map((w) => ({
        id: w.id,
        group: 'Pencairan',
        label: `${w.id} · ${w.campaignTitle}`,
        meta: `${w.status} · Rp ${w.amount.toLocaleString('id-ID')}`,
        route: '/admin/pencairan-dana',
      })),
      ...reports.map((r) => ({
        id: r.id,
        group: 'Laporan',
        label: `${r.id} · ${r.category}`,
        meta: `${r.status} · ${r.relatedObjectLabel}`,
        route: '/admin/laporan-pengguna',
      })),
    ]

    const all = [...ROUTE_COMMANDS, ...liveRecords]
    const q = query.trim().toLowerCase()
    if (!q) return all.slice(0, 8)
    return all
      .filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.meta.toLowerCase().includes(q) ||
          item.group.toLowerCase().includes(q),
      )
      .slice(0, 10)
  }, [query, goods, campaigns, users, withdrawals, reports, fundraiserApps])

  if (!isOpen) return null

  return createPortal(
    <div className="fixed inset-0 z-[85] flex items-start justify-center px-4 pt-[12vh]">
      <div
        className="absolute inset-0 bg-[#000000]/35 backdrop-blur-[2px]"
        onClick={handleClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Pencarian cepat Command Center Admin"
        className="admin-elevated-shadow relative z-10 w-full max-w-[580px] overflow-hidden rounded-2xl border border-[#E6E6E6] bg-white"
      >
        <div className="flex items-center gap-3 border-b border-[#E6E6E6] px-4 py-3">
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ketik halaman, ID barang, nama pengguna, atau laporan..."
            aria-label="Cari halaman atau data admin"
            className="w-full bg-transparent text-[14px] text-[#000000] placeholder:text-[#616161] focus:outline-none"
          />
          <button
            type="button"
            onClick={handleClose}
            className="rounded-md border border-[#E6E6E6] px-2 py-0.5 text-[11px] font-medium text-[#616161] hover:bg-[#F6F6F6]"
          >
            Esc
          </button>
        </div>

        <div className="admin-scroll max-h-[360px] overflow-y-auto p-2">
          {entries.length === 0 ? (
            <div className="px-4 py-8 text-center text-[13.5px] text-[#616161]">
              Tidak ada hasil untuk "{query}".
            </div>
          ) : (
            <ul className="space-y-0.5">
              {entries.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      navigate(item.route)
                      handleClose()
                    }}
                    className="flex w-full items-center justify-between gap-3 rounded-[10px] px-3 py-2 text-left hover:bg-[#EDF9F6]"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[13.5px] font-medium text-[#000000]">
                        {item.label}
                      </p>
                      <p className="truncate text-[12px] text-[#616161]">{item.meta}</p>
                    </div>
                    <span className="shrink-0 text-[11px] font-medium text-[#616161]">
                      {item.group}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>,
    document.body,
  )
}
