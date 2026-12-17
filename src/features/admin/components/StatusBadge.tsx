/**
 * Status Badge DonDu: pil warna lembut dengan titik 6px dan teks kontras WCAG AA.
 * Lima keluarga warna resmi (DESIGN.md bagian 7), tidak ada warna status baru.
 */

type BadgeTone = 'emerald' | 'amber' | 'orange' | 'red' | 'blue' | 'neutral'

const TONE_STYLES: Record<BadgeTone, { text: string; dot: string; bg: string }> = {
  emerald: { text: '#056B4A', dot: '#06865D', bg: '#EEFFFA' },
  amber: { text: '#945B00', dot: '#D98A00', bg: '#FFF7E0' },
  orange: { text: '#B54103', dot: '#E8590C', bg: '#FFF1E6' },
  red: { text: '#B42318', dot: '#D92D20', bg: '#FFF1F1' },
  blue: { text: '#1652C7', dot: '#1C64F2', bg: '#EAF1FF' },
  neutral: { text: '#616161', dot: '#9E9E9E', bg: '#EFEFEF' },
}

const STATUS_TONE_MAP: Record<string, { tone: BadgeTone; label?: string }> = {
  Available: { tone: 'emerald', label: 'Tampil' },
  Approved: { tone: 'emerald', label: 'Disetujui' },
  Completed: { tone: 'emerald', label: 'Selesai' },
  Resolved: { tone: 'emerald', label: 'Selesai' },
  Aktif: { tone: 'emerald', label: 'Aktif' },
  Success: { tone: 'emerald', label: 'Berhasil' },
  Terverifikasi: { tone: 'emerald', label: 'Terverifikasi' },

  Pending: { tone: 'amber', label: 'Menunggu' },
  'Menunggu Verifikasi': { tone: 'amber', label: 'Menunggu Verifikasi' },

  Revision: { tone: 'orange', label: 'Perlu Revisi' },
  'Perlu Revisi': { tone: 'orange', label: 'Perlu Revisi' },
  'In Review': { tone: 'orange', label: 'Sedang Ditangani' },

  'In Handover': { tone: 'blue', label: 'Penyerahan' },
  Processing: { tone: 'blue', label: 'Diproses' },

  Rejected: { tone: 'red', label: 'Ditolak' },
  Disputed: { tone: 'red', label: 'Sengketa' },
  Failed: { tone: 'red', label: 'Gagal' },
  Diblokir: { tone: 'red', label: 'Diblokir' },

  Inactive: { tone: 'neutral', label: 'Nonaktif' },
  Archived: { tone: 'neutral', label: 'Arsip' },
  Cancelled: { tone: 'neutral', label: 'Dibatalkan' },
  Nonaktif: { tone: 'neutral', label: 'Nonaktif' },
  Draft: { tone: 'neutral', label: 'Draf' },
}

export function StatusBadge({
  status,
  customLabel,
}: {
  status: string
  customLabel?: string
}) {
  const mapped = STATUS_TONE_MAP[status] ?? { tone: 'neutral' as BadgeTone }
  const palette = TONE_STYLES[mapped.tone]

  return (
    <span
      className="admin-badge"
      style={{ backgroundColor: palette.bg, color: palette.text }}
    >
      <span
        className="admin-badge__dot"
        style={{ backgroundColor: palette.dot }}
        aria-hidden="true"
      />
      <span>{customLabel ?? mapped.label ?? status}</span>
    </span>
  )
}
