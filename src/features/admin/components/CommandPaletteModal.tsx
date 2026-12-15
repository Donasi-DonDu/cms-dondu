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
  { id: 'nav-dash', group: 'Halaman', label: 'Dashboard Overview', meta: 'Ringkasan & antrean prioritas', route: '/admin' },
  { id: 'nav-goods', group: 'Halaman', label: 'Daftar & Moderasi Barang', meta: 'Approve, revisi, atau tolak barang', route: '/admin/barang' },
  { id: 'nav-cat', group: 'Halaman', label: 'Kategori Barang', meta: 'Kelola kategori marketplace donasi', route: '/admin/barang/kategori' },
  { id: 'nav-req', group: 'Halaman', label: 'Permintaan Barang', meta: 'Monitoring & penanganan sengketa', route: '/admin/permintaan-barang' },
  { id: 'nav-users', group: 'Halaman', label: 'Pengguna & Penggalang', meta: 'Akun user & verifikasi KTP penggalang', route: '/admin/pengguna' },
  { id: 'nav-cmp', group: 'Halaman', label: 'Manajemen Campaign', meta: 'Verifikasi pengajuan penggalangan dana', route: '/admin/campaign' },
  { id: 'nav-money', group: 'Halaman', label: 'Donasi Uang (Midtrans)', meta: 'Monitoring pembayaran & log webhook', route: '/admin/donasi-uang' },
  { id: 'nav-wdr', group: 'Halaman', label: 'Penarikan Dana', meta: 'Verifikasi pencairan & bukti transfer', route: '/admin/penarikan-dana' },
  { id: 'nav-rpt', group: 'Halaman', label: 'Laporan & Transparansi', meta: 'Penanganan laporan & usage reports', route: '/admin/laporan' },
  { id: 'nav-log', group: 'Halaman', label: 'Log Aktivitas', meta: 'Audit trail tindakan Admin', route: '/admin/log-aktivitas' },
  { id: 'nav-ntf', group: 'Halaman', label: 'Notifikasi Admin', meta: 'Pusat peringatan tindakan', route: '/admin/notifikasi' },
  { id: 'nav-cfg', group: 'Halaman', label: 'Pengaturan', meta: 'Profil Admin & kebijakan sistem', route: '/admin/pengaturan' },
]

export function CommandPaletteModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean
  onClose: () => void
}) {
  const navigate = useNavigate()
  const { goods, campaigns, users, reports, withdrawals } = useAdminSimulation()
  const [query, setQuery] = useState('')

  const handleClose = () => {
    setQuery('')
    onClose()
  }

  useEffect(() => {
    if (!isOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setQuery('')
        onClose()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [isOpen, onClose])

  const entries = useMemo(() => {
    const liveRecords: CommandEntry[] = [
      ...goods.map((g) => ({
        id: g.id,
        group: 'Barang',
        label: `${g.id} · ${g.name}`,
        meta: `${g.status} · ${g.donorName}`,
        route: '/admin/barang',
      })),
      ...campaigns.map((c) => ({
        id: c.id,
        group: 'Campaign',
        label: `${c.id} · ${c.title}`,
        meta: `${c.status} · ${c.fundraiserName}`,
        route: '/admin/campaign',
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
        route: '/admin/penarikan-dana',
      })),
      ...reports.map((r) => ({
        id: r.id,
        group: 'Laporan',
        label: `${r.id} · ${r.category}`,
        meta: `${r.status} · ${r.relatedObjectLabel}`,
        route: '/admin/laporan',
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
  }, [query, goods, campaigns, users, withdrawals, reports])

  if (!isOpen) return null

  return createPortal(
    <div className="fixed inset-0 z-[85] flex items-start justify-center px-4 pt-[12vh]">
      <div
        className="absolute inset-0 bg-[#111815]/35 backdrop-blur-[2px]"
        onClick={handleClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Pencarian cepat Command Center Admin"
        className="admin-elevated-shadow relative z-10 w-full max-w-[580px] overflow-hidden rounded-2xl border border-[#E6EBE8] bg-white"
      >
        <div className="flex items-center gap-3 border-b border-[#E6EBE8] px-4 py-3">
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ketik halaman, ID barang, nama pengguna, atau laporan..."
            aria-label="Cari halaman atau data admin"
            className="w-full bg-transparent text-[14px] text-[#111815] placeholder:text-[#8C9992] focus:outline-none"
          />
          <button
            type="button"
            onClick={handleClose}
            className="rounded-md border border-[#E6EBE8] px-2 py-0.5 text-[11px] font-medium text-[#5A6861] hover:bg-[#F2F5F3]"
          >
            Esc
          </button>
        </div>

        <div className="admin-scroll max-h-[360px] overflow-y-auto p-2">
          {entries.length === 0 ? (
            <div className="px-4 py-8 text-center text-[13.5px] text-[#5A6861]">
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
                      <p className="truncate text-[13.5px] font-medium text-[#111815]">
                        {item.label}
                      </p>
                      <p className="truncate text-[12px] text-[#5A6861]">{item.meta}</p>
                    </div>
                    <span className="shrink-0 text-[11px] font-medium text-[#5A6861]">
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
