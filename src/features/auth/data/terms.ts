/**
 * Konten Syarat dan Ketentuan Dondu.
 * Teks diambil dari desain Dondu 1 (screen "S&K").
 */
export interface LegalSection {
  title: string;
  body: string;
}

export const termsTitle = "Syarat dan Ketentuan Dondu";

export const termsIntro =
  "Dengan menggunakan Dondu, kamu memahami dan menyetujui ketentuan yang mengatur penggunaan platform, akun, serta aktivitas donasi.";

export const termsSections: LegalSection[] = [
  {
    title: "1. Penggunaan Akun",
    body: "Pengguna bertanggung jawab atas informasi yang diberikan saat membuat akun dan wajib menjaga kerahasiaan data akun.",
  },
  {
    title: "2. Aktivitas Donasi",
    body: "Donasi uang maupun barang dilakukan berdasarkan informasi kebutuhan pada masing-masing campaign. Pastikan informasi campaign sebelum memberikan bantuan.",
  },
  {
    title: "3. Penggalangan Dana",
    body: "Penggalangan yang dibuat melalui Dondu mengikuti proses verifikasi dan ketentuan yang berlaku sebelum dipublikasikan.",
  },
  {
    title: "4. Transparansi",
    body: "Informasi terkait perkembangan campaign, pencairan, serta laporan penggunaan dana dan donasi barang dapat dipantau sesuai informasi yang tersedia pada platform.",
  },
  {
    title: "5. Persetujuan",
    body: "Dengan memberikan persetujuan dan membuat akun, pengguna menyatakan telah membaca dan memahami ketentuan yang berlaku.",
  },
];
