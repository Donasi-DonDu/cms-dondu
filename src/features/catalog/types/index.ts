/* -------------------------------------------------------------------------- */
/*  Tipe data halaman Katalog Donasi                                           */
/* -------------------------------------------------------------------------- */

export interface CatalogItem {
  id: string
  title: string
  excerpt: string
  organizer: string
  category: string
  /** Wilayah campaign, dipakai filter lokasi. */
  location: string
  tags: string[]
  image: string
  imageAlt: string
  raised: number
  target: number
  donors: number
  daysLeft: number
  /** Sisa hari yang ditampilkan pada hero (desain menampilkan angka berbeda). */
  heroDaysLeft?: number
}

export interface DistributionItem {
  id: string
  title: string
  organizer: string
  excerpt: string
  image: string
  imageAlt: string
  /** Nominal dana yang sudah dicairkan, sudah diformat sesuai desain. */
  amount: string
  /** Tanggal penyaluran, sudah diformat sesuai desain. */
  date: string
}

export interface CatalogFilterState {
  category: string
  /** Wilayah campaign, dipakai filter lokasi. */
  location: string
  sort: string
  query: string
}
