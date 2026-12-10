import type { TermsSection } from '@/features/landing/types'

/** Paragraf pembuka halaman Syarat & Ketentuan. */
export const TERMS_INTRO =
  'Selamat datang di Dondu. Dengan menggunakan Dondu, kamu memahami dan menyetujui ketentuan yang mengatur penggunaan platform, akun, serta aktivitas donasi. Ketentuan ini berlaku bagi seluruh pengguna Dondu, baik sebagai pendonasi maupun sebagai penggalang dana.'

export const TERMS_SECTIONS: TermsSection[] = [
  {
    number: '1.',
    title: 'Penggunaan Akun',
    paragraphs: [
      'Pengguna bertanggung jawab atas informasi yang diberikan saat membuat akun dan wajib menjaga kerahasiaan data akun. Informasi yang diberikan harus benar, sesuai dengan kondisi pengguna, dan tidak digunakan untuk tujuan yang melanggar ketentuan Dondu.',
      'Pengguna bertanggung jawab atas aktivitas yang dilakukan melalui akunnya. Apabila terdapat penggunaan akun yang mencurigakan atau tidak sah, pengguna dapat menghubungi Dondu untuk mendapatkan bantuan.',
    ],
  },
  {
    number: '2.',
    title: 'Aktivitas Donasi',
    paragraphs: [
      'Donasi uang maupun barang dilakukan berdasarkan informasi kebutuhan pada masing-masing campaign. Pengguna disarankan untuk membaca dan memastikan informasi campaign sebelum memberikan bantuan.',
      'Donasi yang telah diberikan melalui Dondu diproses sesuai dengan mekanisme yang tersedia pada platform. Untuk donasi barang, pengguna wajib menyerahkan barang sesuai dengan jenis, kondisi, dan ketentuan yang ditetapkan oleh penggalang dana.',
    ],
  },
  {
    number: '3.',
    title: 'Penggalangan Dana',
    paragraphs: [
      'Penggalangan dana yang dibuat melalui Dondu mengikuti proses verifikasi dan ketentuan yang berlaku sebelum dipublikasikan.',
      'Penggalang dana bertanggung jawab atas informasi campaign yang diberikan, termasuk tujuan penggalangan, target, kebutuhan donasi, serta informasi pendukung lainnya. Informasi yang disampaikan harus sesuai dengan kondisi sebenarnya dan tidak boleh digunakan untuk menyesatkan pengguna.',
      'Dondu dapat melakukan pemeriksaan terhadap campaign dan mengambil tindakan apabila ditemukan informasi atau aktivitas yang tidak sesuai dengan ketentuan platform.',
    ],
  },
  {
    number: '4.',
    title: 'Transparansi',
    paragraphs: [
      'Informasi terkait perkembangan campaign, pencairan, serta laporan penggunaan dana dan donasi barang dapat dipantau sesuai informasi yang tersedia pada platform.',
      'Penggalang dana bertanggung jawab untuk memberikan informasi yang sesuai mengenai perkembangan campaign dan penggunaan donasi. Informasi tersebut menjadi bagian dari upaya Dondu dalam menjaga transparansi antara penggalang dana dan pendonasi.',
    ],
  },
  {
    number: '5.',
    title: 'Keamanan dan Verifikasi',
    paragraphs: [
      'Dalam proses tertentu, Dondu dapat meminta pengguna melakukan verifikasi identitas, email, nomor telepon, atau data lain yang diperlukan untuk menjaga keamanan platform.',
      'Pengguna wajib memberikan informasi yang benar dalam proses verifikasi. Data yang digunakan dalam proses verifikasi akan diproses sesuai dengan Kebijakan Privasi Dondu.',
    ],
  },
  {
    number: '6.',
    title: 'Larangan Penggunaan Platform',
    paragraphs: [
      'Pengguna tidak diperbolehkan menggunakan Dondu untuk melakukan aktivitas yang melanggar hukum, memberikan informasi palsu, melakukan penipuan, menyalahgunakan akun, atau menggunakan platform untuk tujuan yang dapat merugikan pengguna lain.',
      'Apabila ditemukan pelanggaran, Dondu dapat melakukan pembatasan atau penghentian akses terhadap akun maupun campaign sesuai dengan tingkat pelanggaran yang terjadi.',
    ],
  },
  {
    number: '7.',
    title: 'Perubahan Ketentuan',
    paragraphs: [
      'Dondu dapat melakukan perubahan terhadap Syarat dan Ketentuan apabila diperlukan untuk menyesuaikan perkembangan layanan, sistem, maupun ketentuan yang berlaku.',
      'Perubahan ketentuan akan diinformasikan melalui platform. Pengguna diharapkan untuk membaca ketentuan yang berlaku sebelum menggunakan layanan Dondu.',
    ],
  },
  {
    number: '8.',
    title: 'Persetujuan',
    paragraphs: [
      'Dengan menggunakan Dondu, membuat akun, melakukan donasi, maupun membuat campaign, pengguna menyatakan telah membaca, memahami, dan menyetujui Syarat dan Ketentuan yang berlaku.',
      'Jika pengguna tidak menyetujui ketentuan ini, pengguna tidak dapat menggunakan layanan Dondu yang memerlukan persetujuan terhadap ketentuan tersebut.',
    ],
  },
]
