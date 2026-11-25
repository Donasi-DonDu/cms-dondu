import type { HelpCategory, HelpFaq } from "@/features/help/types";

export const HELP_CATEGORIES: HelpCategory[] = [
  {
    id: "faq",
    title: "Pertanyaan yang Sering Diajukan",
    description: "Temukan jawaban untuk pertanyaan umum seputar Dondu.",
    icon: "question",
    href: "#faq",
  },
  {
    id: "panduan",
    title: "Panduan Penggunaan",
    description: "Pelajari cara berdonasi uang maupun barang melalui Dondu.",
    icon: "file-text",
    href: "/cara-berdonasi",
  },
  {
    id: "kendala",
    title: "Kendala Pembayaran & Donasi",
    description:
      "Solusi untuk kendala transaksi, pembayaran, atau proses donasi.",
    icon: "wallet",
    href: "#faq",
  },
  {
    id: "kontak",
    title: "Kontak Bantuan",
    description:
      "Hubungi tim Dondu jika belum menemukan solusi yang kamu butuhkan.",
    icon: "whatsapp",
    href: "https://wa.me/622150001234",
  },
];

/** Data dummy — sementara menunggu endpoint CRUD dari backend. */
export const HELP_FAQ_ITEMS: HelpFaq[] = [
  {
    id: "bentuk-donasi",
    category: "faq",
    question: "Apa saja bentuk donasi yang bisa diberikan di Dondu?",
    answer:
      "Dondu menyediakan dua bentuk donasi, yaitu donasi uang dan donasi barang. Jenis donasi yang tersedia bergantung pada kebutuhan masing-masing campaign.",
    isPublished: true,
  },
  {
    id: "cara-donasi-uang",
    category: "faq",
    question: "Bagaimana cara melakukan donasi uang?",
    answer:
      "Pilih campaign, tentukan nominal donasi, lalu selesaikan pembayaran melalui metode yang tersedia seperti QRIS, transfer bank, atau e-wallet. Kuitansi digital dikirim ke email setelah pembayaran berhasil.",
    isPublished: true,
  },
  {
    id: "cara-donasi-barang",
    category: "faq",
    question: "Bagaimana cara melakukan donasi barang?",
    answer:
      "Pilih campaign donasi barang, tentukan jenis dan jumlah barang yang akan disalurkan, lalu konfirmasi penjemputan atau pengantaran ke posko yang tertera pada detail campaign.",
    isPublished: true,
  },
  {
    id: "campaign-terverifikasi",
    category: "faq",
    question:
      "Bagaimana saya mengetahui campaign yang saya pilih sudah terverifikasi?",
    answer:
      "Setiap campaign menampilkan tanda terverifikasi pada kartu dan halaman detailnya. Penggalang wajib melengkapi verifikasi identitas dan dokumen pendukung sebelum campaign tayang.",
    isPublished: true,
  },
  {
    id: "kendala-pembayaran",
    category: "kendala",
    question: "Pembayaran saya gagal, apa yang harus dilakukan?",
    answer:
      "Cek kembali status transaksi di menu riwayat donasi. Jika dana sudah terpotong namun status belum berubah, tunggu maksimal 1x24 jam atau hubungi tim bantuan dengan menyertakan bukti pembayaran.",
    isPublished: true,
  },
  {
    id: "laporan-donasi",
    category: "faq",
    question: "Apakah laporan penggunaan donasi bisa saya lihat?",
    answer:
      "Bisa. Riwayat pencairan, nominal, tanggal, dan bukti penggunaan dana tersedia di halaman transparansi campaign, sehingga kamu dapat memantau penyaluran donasi kapan saja.",
    isPublished: true,
  },
];
