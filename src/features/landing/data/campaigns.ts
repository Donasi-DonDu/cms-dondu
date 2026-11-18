import type { Campaign, Category } from '@/features/landing/types'

export const CATEGORIES: Category[] = [
  { id: 'bencana', label: 'Bencana Alam' },
  { id: 'kesehatan', label: 'Kesehatan' },
  { id: 'pendidikan', label: 'Pendidikan' },
  { id: 'sosial', label: 'Sosial' },
]

export const CAMPAIGNS: Campaign[] = [
  {
    id: 'karhutla-kalimantan',
    title: 'Di Saat Karhutla Membutuhkan, Bantuan Kita Menjadi Harapan',
    excerpt:
      'Karhutla sedang berada dalam kondisi yang membutuhkan perhatian dan bantuan dari berbagai pihak. Di sejumlah posko, kebutuhan masih terus bertambah dan belum seluruhnya dapat terpenuhi.',
    organizer: 'Tim Relawan Kalimantan',
    category: 'bencana',
    tags: ['Bencana Alam', 'Kebakaran Hutan'],
    image: '/landing/karhutla.jpg',
    imageAlt: 'Kebakaran lahan gambut terlihat dari udara dengan asap tebal',
    raised: 100_200_000,
    target: 200_200_000,
    donors: 1_000,
    daysLeft: 7,
  },
  {
    id: 'banjir-demak',
    title: 'Bantu 350 Keluarga Korban Banjir Demak Kembali ke Rumah',
    excerpt:
      'Ratusan keluarga masih tinggal di pengungsian setelah banjir merendam permukiman. Bantuan difokuskan untuk kebutuhan dapur umum, air bersih, dan perlengkapan tidur.',
    organizer: 'Yayasan Peduli Demak',
    category: 'bencana',
    tags: ['Bencana Alam', 'Banjir'],
    image: '/landing/flood.jpg',
    imageAlt: 'Permukiman warga terendam banjir',
    raised: 428_500_000,
    target: 600_000_000,
    donors: 3_862,
    daysLeft: 12,
  },
  {
    id: 'operasi-aisyah',
    title: 'Bantu Biaya Operasi Jantung Aisyah yang Baru Berusia 7 Tahun',
    excerpt:
      'Aisyah harus segera menjalani operasi jantung. Keluarga sudah mengupayakan segala hal, namun biaya tindakan dan perawatan pascaoperasi masih jauh dari cukup.',
    organizer: 'Sahabat Aisyah',
    category: 'kesehatan',
    tags: ['Kesehatan', 'Anak'],
    image: '/landing/medical.jpg',
    imageAlt: 'Petugas kesehatan memeriksa pasien di posko layanan',
    raised: 87_400_000,
    target: 120_000_000,
    donors: 1_508,
    daysLeft: 6,
  },
  {
    id: 'beasiswa-papua',
    title: 'Beasiswa Satu Tahun untuk 120 Anak di Pelosok Papua',
    excerpt:
      'Banyak anak di distrik terpencil harus berhenti sekolah karena jarak dan biaya. Program ini menanggung seragam, buku, dan biaya asrama selama satu tahun penuh.',
    organizer: 'Yayasan Cerdas Nusantara',
    category: 'pendidikan',
    tags: ['Pendidikan', 'Beasiswa'],
    image: '/landing/school.jpg',
    imageAlt: 'Anak-anak sekolah membawa buku di halaman sekolah',
    raised: 96_300_000,
    target: 180_000_000,
    donors: 741,
    daysLeft: 34,
  },
]

/** Tiga kampanye yang tampil pada galeri besar di bawah daftar kampanye. */
export const FEATURED_IDS = ['banjir-demak', 'karhutla-kalimantan', 'operasi-aisyah'] as const
