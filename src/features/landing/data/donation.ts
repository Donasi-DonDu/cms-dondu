import type { DonationStep, JourneyStep, TrackingFeature } from '@/features/landing/types'

/** Section "Lebih Dekat dengan Perjalanan Donasimu". */
export const JOURNEY_STEPS: JourneyStep[] = [
  {
    id: 'donasikan',
    title: 'Donasikan',
    description:
      'Pilih campaign yang ingin kamu dukung, lalu berikan donasi sesuai kebutuhan, baik dalam bentuk uang maupun barang.',
    image: '/landing/shelter.jpg',
    icon: 'heart-hand',
  },
  {
    id: 'dikelola',
    title: 'Dikelola & Disalurkan',
    description:
      'Donasi yang terkumpul akan dikelola dan disalurkan oleh penggalang dana sesuai dengan kebutuhan serta tujuan campaign.',
    image: '/landing/social.jpg',
    icon: 'wallet',
  },
  {
    id: 'laporan',
    title: 'Terima & Pantau Laporan',
    description:
      'Setiap penyaluran disertai bukti dan laporan penggunaan dana yang bisa kamu pantau kapan saja lewat halaman transparansi.',
    image: '/landing/medical.jpg',
    icon: 'chart',
  },
]

/** Stepper "Donasi Uang". */
export const MONEY_STEPS: DonationStep[] = [
  {
    id: 'uang-pilih',
    title: 'Pilih Campaign',
    description: 'Temukan campaign yang ingin kamu dukung dan lihat kebutuhan yang sedang dibutuhkan.',
    icon: 'search',
  },
  {
    id: 'uang-nominal',
    title: 'Tentukan Nominal',
    description: 'Pilih nominal donasi yang ingin diberikan, lalu lanjutkan ke metode pembayaran yang tersedia.',
    icon: 'wallet',
    active: true,
  },
  {
    id: 'uang-bayar',
    title: 'Selesaikan Pembayaran',
    description: 'Lakukan pembayaran sesuai instruksi dan pastikan transaksi berhasil.',
    icon: 'lock',
  },
  {
    id: 'uang-berhasil',
    title: 'Donasi Berhasil',
    description: 'Donasi akan tercatat dan kamu bisa memantau riwayat serta laporan campaign.',
    icon: 'check-circle',
  },
]

/** Stepper "Donasi Barang" (alur dibaca dari kanan ke kiri pada desain). */
export const GOODS_STEPS: DonationStep[] = [
  {
    id: 'barang-pilih',
    title: 'Pilih Barang yang Dibutuhkan',
    description: 'Lihat daftar barang yang sedang dibutuhkan pada campaign dan pilih barang yang ingin kamu donasikan.',
    icon: 'package',
    active: true,
  },
  {
    id: 'barang-jumlah',
    title: 'Tentukan Jumlah & Lokasi',
    description: 'Masukkan jumlah barang yang akan diberikan, kemudian pilih lokasi penyerahan yang tersedia.',
    icon: 'map-pin',
  },
  {
    id: 'barang-konfirmasi',
    title: 'Konfirmasi Donasi',
    description: 'Periksa kembali barang dan lokasi penyerahan, lalu konfirmasi donasi melalui Dondu.',
    icon: 'check-circle',
    active: true,
  },
  {
    id: 'barang-serahkan',
    title: 'Serahkan Barang',
    description: 'Serahkan barang ke lokasi yang telah ditentukan sesuai jadwal dan informasi yang diberikan.',
    icon: 'hand',
  },
]

/** Section "Donasi Yang Kamu Berikan, Bisa Kamu Pantau". */
export const TRACKING_FEATURES: TrackingFeature[] = [
  {
    id: 'penggalang',
    title: 'Penggalang Dana Terverifikasi',
    description: 'Campaign dibuat oleh penggalang yang telah melalui proses verifikasi.',
    icon: 'users',
  },
  {
    id: 'pencairan',
    title: 'Pencairan Dana Diverifikasi',
    description: 'Pengajuan pencairan diperiksa oleh Admin sebelum disetujui.',
    icon: 'shield-check',
  },
  {
    id: 'riwayat',
    title: 'Riwayat Transparan',
    description: 'Perkembangan dana dan riwayat pencairan dapat dipantau.',
    icon: 'clock',
  },
  {
    id: 'barang',
    title: 'Laporan Donasi Barang',
    description: 'Barang yang diterima dan penggunaannya dapat diketahui.',
    icon: 'package',
  },
  {
    id: 'monitoring',
    title: 'Monitoring Campaign',
    description: 'Laporan penggunaan dana dan barang dipantau oleh Admin.',
    icon: 'chart',
  },
]

export const TRACKING_INTRO =
  'Setiap donasi akan tercatat dan dikelola dengan jelas. Kami memastikan setiap bantuan sampai kepada yang membutuhkan, serta dapat kamu pantau melalui laporan transparansi di Dondu.'
