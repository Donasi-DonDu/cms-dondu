import type { ReactNode } from 'react'

interface StatCardProps {
  label: string
  value: string
  hint?: string
  /** Nilai aksen dipakai maksimal 1–2 kartu per layar agar tidak berisik. */
  accent?: boolean
  /** Tautan "lihat detail" di bawah angka, opsional. */
  action?: ReactNode
}

/**
 * Kartu ringkasan angka: label kecil, angka besar tabular, keterangan pendek.
 * Tidak memakai ikon dekoratif atau persentase karangan, hanya angka dari data.
 */
export function StatCard({ label, value, hint, accent = false, action }: StatCardProps) {
  return (
    <div className="admin-card flex flex-col justify-between gap-3 p-5">
      <p className="admin-eyebrow">{label}</p>
      <div>
        <p className={`admin-stat-value ${accent ? 'admin-stat-value--accent' : ''}`}>{value}</p>
        {hint && <p className="mt-1.5 text-[12.5px] leading-snug text-[#616161]">{hint}</p>}
        {action && <div className="mt-3">{action}</div>}
      </div>
    </div>
  )
}
