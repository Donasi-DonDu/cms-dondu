export interface CatalogItem {
  id: string
  title: string
  excerpt: string
  organizer: string
  category: string
  location: string
  tags: string[]
  image: string
  imageAlt: string
  raised: number
  target: number
  donors: number
  daysLeft: number
  heroDaysLeft?: number
  /** Persentase capaian dari `progress_percentage` backend, bila tersedia. */
  progressPercentage?: number
  deadline: string
  status: string
}

export interface DistributionItem {
  id: string
  title: string
  organizer: string
  excerpt: string
  image: string
  imageAlt: string
  amount: string
  date: string
}

export interface CatalogFilterState {
  category: string
  location: string
  sort: string
  query: string
}

/** Halalaman detail campaign */
export interface DonationItem {
  name: string
  description: string
  note: string
  tags: string[]
}

export interface PickupLocation {
  name: string
  address: string
  time: string
  isNearest?: boolean
}

export interface DonationActivity {
  name: string
  text: string
  date: string
}

export interface HistoryEntry {
  title: string
  description: string
  date: string
  amount?: string
  status: string
}