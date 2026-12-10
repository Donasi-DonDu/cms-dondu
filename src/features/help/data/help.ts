import type { HelpCategory } from "@/features/help/types";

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
