import type { FaqItem } from '@/features/landing/types'

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'bentuk',
    question: 'Apa saja bentuk donasi yang bisa diberikan di Dondu?',
    answer:
      'Dondu menyediakan dua bentuk donasi, yaitu donasi uang dan donasi barang. Jenis donasi yang tersedia bergantung pada kebutuhan masing-masing campaign.',
  },
  {
    id: 'uang',
    question: 'Bagaimana cara melakukan donasi uang?',
    answer:
      'Pilih campaign, tentukan nominal donasi, lalu selesaikan pembayaran melalui metode yang tersedia seperti QRIS, transfer bank, atau e-wallet. Kuitansi digital dikirim ke email setelah pembayaran berhasil.',
  },
  {
    id: 'verifikasi',
    question: 'Bagaimana saya mengetahui campaign yang saya pilih sudah terverifikasi?',
    answer:
      'Setiap campaign menampilkan tanda terverifikasi pada kartu dan halaman detailnya. Penggalang wajib melengkapi verifikasi identitas dan dokumen pendukung sebelum campaign tayang.',
  },
  {
    id: 'laporan',
    question: 'Apakah laporan penggunaan donasi bisa saya lihat?',
    answer:
      'Bisa. Riwayat pencairan, nominal, tanggal, dan bukti penggunaan dana tersedia di halaman transparansi campaign, sehingga kamu dapat memantau penyaluran donasi kapan saja.',
  },
]
