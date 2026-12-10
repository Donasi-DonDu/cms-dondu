import type { PrivacySection } from '@/features/landing/types'

/** Paragraf pembuka halaman Kebijakan Privasi. */
export const PRIVACY_INTRO =
  'Kebijakan Privasi ini menjelaskan bagaimana Dondu mengumpulkan, menggunakan, menjaga, dan memproses informasi pengguna ketika menggunakan layanan Dondu. Dengan menggunakan Dondu, pengguna memahami dan menyetujui pemrosesan informasi sebagaimana dijelaskan dalam kebijakan ini.'

export const PRIVACY_SECTIONS: PrivacySection[] = [
  {
    number: '1.',
    title: 'Informasi yang Dikumpulkan',
    paragraphs: [
      'Dondu dapat mengumpulkan informasi yang diberikan pengguna saat membuat akun dan menggunakan layanan, seperti nama, alamat email, nomor telepon, serta informasi lain yang diperlukan untuk menjalankan layanan.',
    ],
  },
  {
    number: '2.',
    title: 'Penggunaan Informasi',
    paragraphs: [
      'Informasi pengguna digunakan untuk mengelola akun, menjalankan layanan donasi, mendukung proses transaksi, dan memberikan informasi terkait layanan Dondu. Informasi tersebut juga dapat digunakan untuk mendukung proses verifikasi, menjaga keamanan akun, serta membantu Dondu memberikan layanan yang sesuai dengan kebutuhan pengguna.',
    ],
  },
  {
    number: '3.',
    title: 'Keamanan Data',
    paragraphs: [
      'Dondu berupaya menjaga informasi pengguna dan mencegah akses atau penggunaan yang tidak sah.',
      'Dondu menerapkan langkah-langkah yang diperlukan untuk menjaga keamanan informasi yang dikelola melalui platform. Namun, pengguna juga bertanggung jawab untuk menjaga keamanan akun, termasuk tidak membagikan informasi login kepada pihak lain.',
    ],
  },
  {
    number: '4.',
    title: 'Berbagi Informasi',
    paragraphs: [
      'Informasi pengguna dapat diproses atau dibagikan apabila diperlukan untuk menjalankan layanan Dondu atau memenuhi kewajiban hukum yang berlaku.',
      'Penggunaan informasi tersebut dilakukan sesuai dengan kebutuhan layanan dan tidak dimaksudkan untuk digunakan di luar tujuan yang berkaitan dengan operasional Dondu, kecuali apabila diperlukan berdasarkan ketentuan hukum.',
    ],
  },
  {
    number: '5.',
    title: 'Hak Pengguna',
    paragraphs: [
      'Pengguna dapat mengakses dan memperbarui informasi akun sesuai dengan fasilitas yang tersedia pada Dondu.',
      'Apabila pengguna menemukan informasi yang tidak sesuai atau membutuhkan bantuan terkait data yang dimiliki, pengguna dapat menghubungi Dondu melalui layanan kontak yang tersedia.',
    ],
  },
  {
    number: '6.',
    title: 'Perubahan Kebijakan',
    paragraphs: [
      'Kebijakan Privasi dapat diperbarui sesuai kebutuhan layanan dan perubahan ketentuan yang berlaku.',
      'Setiap perubahan akan diinformasikan melalui halaman Kebijakan Privasi. Pengguna disarankan untuk memeriksa halaman ini secara berkala agar mengetahui kebijakan yang berlaku saat menggunakan layanan Dondu.',
    ],
  },
]
