import type { LegalSection } from "./terms";

/**
 * Konten Kebijakan Privasi Dondu.
 * Teks diambil dari desain Dondu 1 (screen "Kebijakan Privasi").
 */
export const privacyTitle = "Kebijakan Privasi Dondu";

export const privacySections: LegalSection[] = [
  {
    title: "1. Informasi yang Dikumpulkan",
    body: "Dondu dapat mengumpulkan informasi yang diberikan saat membuat akun dan menggunakan layanan, seperti nama dan alamat email.",
  },
  {
    title: "2. Penggunaan Informasi",
    body: "Informasi digunakan untuk mengelola akun, menjalankan layanan donasi, mendukung proses transaksi, dan memberikan informasi terkait layanan Dondu.",
  },
  {
    title: "3. Keamanan Data",
    body: "Dondu berupaya menjaga informasi pengguna dan mencegah akses atau penggunaan yang tidak sah.",
  },
  {
    title: "4. Berbagi Informasi",
    body: "Informasi dapat diproses apabila diperlukan untuk menjalankan layanan atau memenuhi kewajiban hukum.",
  },
  {
    title: "5. Hak Pengguna",
    body: "Pengguna dapat mengakses dan memperbarui informasi akun sesuai fasilitas yang tersedia.",
  },
  {
    title: "6. Perubahan Kebijakan",
    body: "Kebijakan Privasi dapat diperbarui sesuai kebutuhan layanan dan perubahan akan diinformasikan melalui halaman Kebijakan Privasi.",
  },
];
