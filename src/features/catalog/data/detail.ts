import type {
  DonationActivity,
  DonationItem,
  HistoryEntry,
  PickupLocation,
} from "@/features/catalog/types";

/**
 * Data dummy halaman detail campaign (mengikuti artboard desain).
 * Saat API detail dari backend siap, cukup ganti sumber data di file ini —
 * komponen tidak perlu diubah.
 */

export const DONATION_ITEMS: DonationItem[] = [
  {
    name: "Makanan Instan",
    description: "Contoh: mi instan, makanan kemasan",
    note: "Diprioritaskan untuk kebutuhan konsumsi di posko.",
    tags: ["Min. 1 kardus", "Kemasan utuh", "Belum kedaluwarsa"],
  },
  {
    name: "Minuman",
    description: "Contoh: air mineral, minuman kemasan",
    note: "Barang harus mudah disimpan dan siap digunakan.",
    tags: ["Min. 1 kardus", "Kemasan utuh", "Belum kedaluwarsa"],
  },
  {
    name: "Pakaian",
    description: "Contoh: baju dan pakaian layak pakai",
    note: "Diprioritaskan untuk kebutuhan penerima di posko.",
    tags: ["Min. 1 pcs", "Bersih", "Layak pakai"],
  },
  {
    name: "Kebutuhan Kebersihan",
    description: "Contoh: sabun, sampo, pasta gigi",
    note: "Diprioritaskan untuk kebutuhan konsumsi di posko.",
    tags: ["Min. 1 kardus", "Kemasan utuh", "Belum kedaluwarsa"],
  },
];

export const PICKUP_LOCATIONS: PickupLocation[] = [
  {
    name: "Posko Arktula — Probolinggo",
    address: "Jl. Contoh No. 12, RT 01 RW 02",
    time: "Senin–Minggu · 08.00–17.00 WIB",
    isNearest: true,
  },
  {
    name: "Posko Arktula — Probolinggo",
    address: "Jl. Contoh No. 24, RT 02 RW 03",
    time: "Senin–Minggu · 08.00–17.00 WIB",
    isNearest: true,
  },
  {
    name: "Posko Arktula — Probolinggo",
    address: "Jl. Contoh No. 35, RT 03 RW 04",
    time: "Senin–Minggu · 08.00–17.00 WIB",
    isNearest: true,
  },
];

export const DONATION_ACTIVITIES: DonationActivity[] = [
  {
    name: "Ari Rahmawati",
    text: "telah mendonasikan uang sebesar Rp 250.000 untuk campaign ini.",
    date: "24 Nov 2026 · 15.30 WIB",
  },
  {
    name: "Dimas Pratama",
    text: "telah mendonasikan 2 kardus mi instan ke Posko Arktula — Probolinggo.",
    date: "24 Nov 2026 · 14.15 WIB",
  },
  {
    name: "Ari Rahmawati",
    text: "telah mendonasikan uang sebesar Rp 250.000 untuk campaign ini.",
    date: "24 Nov 2026 · 12.30 WIB",
  },
  {
    name: "Dimas Pratama",
    text: "telah mendonasikan 2 kardus mi instan ke Posko Arktula — Probolinggo.",
    date: "24 Nov 2026 · 10.15 WIB",
  },
];

export const FUND_HISTORY: HistoryEntry[] = [
  {
    title: "Pencairan dana tahap 1",
    amount: "Rp 25.000.000",
    description:
      "dicairkan untuk memenuhi kebutuhan makanan dan peralatan posko.",
    date: "18 Nov 2026 · 10.24 WIB",
    status: "Bukti penyaluran tersedia",
  },
  {
    title: "Dana disalurkan ke kebutuhan campaign",
    amount: "Rp 50.000.000",
    description: "digunakan untuk memenuhi kebutuhan serta logistik pengungsi.",
    date: "20 Nov 2026 · 10.24 WIB",
    status: "Laporan pengungsi tersedia",
  },
  {
    title: "Pencairan dana tahap 2",
    amount: "Rp 75.000.000",
    description: "kembali disalurkan untuk kebutuhan di lokasi terdampak.",
    date: "24 Nov 2026 · 10.24 WIB",
    status: "Bukti penyaluran tersedia",
  },
];

export const GOODS_HISTORY: HistoryEntry[] = [
  {
    title: "Donasi barang diterima",
    description:
      "12 kardus makanan instan diterima di Posko Arktula — Probolinggo.",
    date: "18 Nov 2026 · 10.24 WIB",
    status: "Bukti penyaluran tersedia",
  },
  {
    title: "Donasi barang diverifikasi",
    description:
      "Barang diperiksa dan dinyatakan sesuai dengan ketentuan kebutuhan campaign.",
    date: "18 Nov 2026 · 10.24 WIB",
    status: "Verifikasi selesai",
  },
];

export const CAMPAIGN_ABOUT: string[] = [
  "Penggalang ini dibuat untuk membantu memenuhi kebutuhan masyarakat yang terdampak. Bantuan yang terkumpul akan digunakan sesuai kebutuhan yang telah diinformasikan oleh penggalang dana dan diperbarui melalui laporan campaign.",
  "Pendistribusian dapat dilakukan dalam bentuk uang maupun barang. Untuk donasi barang, jenis dan ketentuan penerimaan mengikuti kebutuhan campaign agar bantuan yang diberikan benar-benar dapat digunakan.",
];
