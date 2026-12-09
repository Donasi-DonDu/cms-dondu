/**
 * Helper format angka & rupiah versi ringkas untuk kartu kampanye.
 * Dipakai lintas komponen landing supaya tidak ada duplikasi logika.
 */

const decimal = new Intl.NumberFormat('id-ID', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 1,
})

const plain = new Intl.NumberFormat('id-ID')

/** 100200000 -> "Rp 100,2 jt" */
export function formatRupiah(value: number): string {
  if (value >= 1_000_000_000) {
    return `Rp ${decimal.format(value / 1_000_000_000)} M`
  }
  if (value >= 1_000_000) {
    return `Rp ${decimal.format(value / 1_000_000)} jt`
  }
  if (value >= 1_000) {
    return `Rp ${decimal.format(value / 1_000)} rb`
  }
  return `Rp ${plain.format(value)}`
}

/** 3862 -> "3.862" */
export function formatNumber(value: number): string {
  return plain.format(value)
}

/** Persentase capaian campaign, dibatasi 0-100. */
export function progressPercent(raised: number, target: number): number {
  if (target <= 0) return 0
  return Math.min(100, Math.max(0, Math.round((raised / target) * 100)))
}

/**
 * Persentase capaian campaign memakai `progress_percentage` backend bila
 * tersedia (nilai apa pun termasuk desimal, dibatasi 0-100);
 * fallback ke hitungan raised/target bila field-nya tidak ada.
 */
export function campaignProgressPercent(
  progressPercentage: number | undefined,
  raised: number,
  target: number,
): number {
  if (
    typeof progressPercentage === "number" &&
    Number.isFinite(progressPercentage)
  ) {
    return Math.min(100, Math.max(0, progressPercentage))
  }
  return progressPercent(raised, target)
}
