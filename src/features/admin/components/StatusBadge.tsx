/**
 * Indikator status tenang (titik 6px + teks kontras WCAG AA),
 * menggantikan kotak warna tebal agar tabel tetap bersih dan mudah dipindai.
 */

type BadgeTone = 'emerald' | 'amber' | 'orange' | 'red' | 'blue' | 'neutral'

const TONE_STYLES: Record<BadgeTone, { text: string; dot: string }> = {
  emerald: { text: '#056B4A', dot: '#06865D' },
  amber: { text: '#945B00', dot: '#D98A00' },
  orange: { text: '#B54103', dot: '#E8590C' },
  red: { text: '#B42318', dot: '#D92D20' },
  blue: { text: '#1652C7', dot: '#1C64F2' },
  neutral: { text: '#5A6861', dot: '#8C9992' },
}

const STATUS_TONE_MAP: Record<string, { tone: BadgeTone; label?: string }> = {
  Available: { tone: 'emerald', label: 'Available' },
  Approved: { tone: 'emerald', label: 'Approved' },
  Completed: { tone: 'emerald', label: 'Completed' },
  Resolved: { tone: 'emerald', label: 'Resolved' },
  Aktif: { tone: 'emerald', label: 'Aktif' },
  Success: { tone: 'emerald', label: 'Success' },
  Terverifikasi: { tone: 'emerald', label: 'Terverifikasi' },

  Pending: { tone: 'amber', label: 'Pending' },
  'Menunggu Verifikasi': { tone: 'amber', label: 'Menunggu Verifikasi' },

  Revision: { tone: 'orange', label: 'Revision' },
  'Perlu Revisi': { tone: 'orange', label: 'Perlu Revisi' },
  'In Review': { tone: 'orange', label: 'In Review' },

  'In Handover': { tone: 'blue', label: 'In Handover' },
  Processing: { tone: 'blue', label: 'Processing' },

  Rejected: { tone: 'red', label: 'Rejected' },
  Disputed: { tone: 'red', label: 'Disputed' },
  Failed: { tone: 'red', label: 'Failed' },

  Inactive: { tone: 'neutral', label: 'Inactive' },
  Archived: { tone: 'neutral', label: 'Archived' },
  Cancelled: { tone: 'neutral', label: 'Cancelled' },
  Nonaktif: { tone: 'neutral', label: 'Nonaktif' },
  Draft: { tone: 'neutral', label: 'Draft' },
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
      className="inline-flex items-center gap-2 text-[13px] font-medium whitespace-nowrap"
      style={{ color: palette.text }}
    >
      <span
        className="h-1.5 w-1.5 rounded-full shrink-0"
        style={{ backgroundColor: palette.dot }}
        aria-hidden="true"
      />
      <span>{customLabel ?? mapped.label ?? status}</span>
    </span>
  )
}
