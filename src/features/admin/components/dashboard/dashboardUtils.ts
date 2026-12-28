export const YEAR_OPTIONS = Array.from({ length: 11 }, (_, idx) => 2021 + idx)

export const MONTH_SHORT_ID = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
]

export const MONTH_FULL_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
]

export function formatCompactRupiah(amount: number): string {
  if (amount <= 0) return 'Rp0'
  if (amount >= 1_000_000_000) {
    const val = (amount / 1_000_000_000).toFixed(1).replace('.', ',')
    return `Rp${val.endsWith(',0') ? val.slice(0, -2) : val} M`
  }
  if (amount >= 1_000_000) {
    const raw = (amount / 1_000_000).toFixed(1).replace('.', ',')
    return `Rp${raw.endsWith(',0') ? raw.slice(0, -2) : raw} jt`
  }
  if (amount >= 1_000) {
    return `Rp${Math.round(amount / 1_000).toLocaleString('id-ID')} rb`
  }
  return `Rp${Math.round(amount).toLocaleString('id-ID')}`
}

export function formatCompactRupiahDecimal(amount: number): string {
  if (amount <= 0) return 'Rp0'
  if (amount >= 1_000_000_000) {
    return `Rp${(amount / 1_000_000_000).toFixed(1).replace('.', ',')} M`
  }
  if (amount >= 1_000_000) {
    return `Rp${(amount / 1_000_000).toFixed(1).replace('.', ',')} jt`
  }
  if (amount >= 1_000) {
    return `Rp${Math.round(amount / 1_000).toLocaleString('id-ID')} rb`
  }
  return `Rp${Math.round(amount).toLocaleString('id-ID')}`
}
