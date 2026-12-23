import type { CatalogItem, DistributionItem } from '@/features/catalog/types'

const CAMPAIGN_IMAGE = '/landing/karhutla.jpg'

const BASE_CAMPAIGN = {
  title: "Di Saat Karhutla Membutuhkan, Bantuan Kita Menjadi Harapan",
  excerpt:
    "Karhutla sedang berada dalam kondisi yang membutuhkan perhatian dan bantuan dari berbagai pihak. Di sejumlah posko, kebutuhan masih terus bertambah dan belum seluruhnya dapat terpenuhi.",
  organizer: "Tim Relawan Kalimantan",
  category: "Bencana Alam",
  location: "Kalimantan",
  tags: ["Bencana Alam", "Kebakaran Hutan"],
  image: CAMPAIGN_IMAGE,
  imageAlt:
    "Kebakaran hutan dan lahan gambut terlihat dari udara dengan asap tebal",
  raised: 100_200_000,
  target: 200_200_000,
  donors: 1_000,
  daysLeft: 7,
  heroDaysLeft: 100,
  deadline: "17 November 2026",
  status: "Aktif",
} as const;

export const CATALOG_ITEMS: CatalogItem[] = Array.from({ length: 10 }, (_, index) => ({
  ...BASE_CAMPAIGN,
  tags: [...BASE_CAMPAIGN.tags],
  id: `campaign-${index + 1}`,
}))

export const LOCATION_OPTIONS = [
  'Lokasi',
  'Semua Lokasi',
  'Kalimantan',
  'Jawa Tengah',
  'Papua',
  'DKI Jakarta',
] as const

export const SORT_OPTIONS = ['Terbaru', 'Terpopuler', 'Hampir Tercapai'] as const

export const DISTRIBUTIONS: DistributionItem[] = Array.from({ length: 4 }, (_, index) => ({
  id: `distribution-${index + 1}`,
  title: 'Di Saat Karhutla Membutuhkan, Bantuan Kita Menjadi Harapan',
  organizer: 'Tim Relawan Kalimantan',
  excerpt:
    'Karhutla sedang berada dalam kondisi yang membutuhkan perhatian dan bantuan dari berbagai pihak. Di sejumlah posko, kebutuhan masih ...',
  image: CAMPAIGN_IMAGE,
  imageAlt: 'Kebakaran hutan dan lahan gambut terlihat dari udara dengan asap tebal',
  amount: 'Rp 6.000.000,0-',
  date: '1 November 2026',
}))

export const ENDING_SOON: CatalogItem[] = CATALOG_ITEMS.slice(0, 2)

export const ITEMS_PER_PAGE = 8
