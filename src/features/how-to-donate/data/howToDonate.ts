import type {
  DonationFlowStep,
  StartGuideStep,
} from "@/features/how-to-donate/types";

export const START_GUIDE_STEPS: StartGuideStep[] = [
  {
    id: "temukan-kebutuhan",
    title: "Temukan Kebutuhan",
    description: "Pilih campaign yang ingin kamu dukung",
    icon: "search",
  },
  {
    id: "pilih-bentuk",
    title: "Pilih Bentuk Bantuan",
    description: "Berikan donasi uang atau barang sesuai kebutuhan",
    icon: "heart-hand",
  },
  {
    id: "pantau-perjalanan",
    title: "Pantau Perjalanannya",
    description: "Pantau progres dan laporan penyaluran donasimu",
    icon: "chart",
  },
];

export const MONEY_FLOW_STEPS: DonationFlowStep[] = [
  {
    id: "uang-pilih-campaign",
    title: "Pilih Campaign",
    description:
      "Temukan campaign yang ingin kamu dukung dan lihat kebutuhan yang sedang dibutuhkan.",
    icon: "search",
    highlighted: false,
  },
  {
    id: "uang-tentukan-nominal",
    title: "Tentukan Nominal",
    description:
      "Pilih nominal donasi yang ingin diberikan, lalu lanjutkan ke metode pembayaran yang tersedia.",
    icon: "wallet",
    highlighted: true,
  },
  {
    id: "uang-selesaikan-pembayaran",
    title: "Selesaikan Pembayaran",
    description:
      "Lakukan pembayaran sesuai instruksi dan pastikan transaksi berhasil.",
    icon: "lock",
    highlighted: false,
  },
  {
    id: "uang-donasi-berhasil",
    title: "Donasi Berhasil",
    description:
      "Donasi akan tercatat dan kamu dapat memantau riwayat serta perkembangan campaign.",
    icon: "check-circle",
    highlighted: true,
  },
];

export const GOODS_FLOW_STEPS: DonationFlowStep[] = [
  {
    id: "barang-pilih",
    title: "Pilih Barang yang Dibutuhkan",
    description:
      "Lihat daftar barang yang sedang dibutuhkan pada campaign dan pilih barang yang ingin kamu donasikan.",
    icon: "package",
    highlighted: true,
  },
  {
    id: "barang-jumlah-lokasi",
    title: "Tentukan Jumlah & Lokasi",
    description:
      "Masukkan jumlah barang yang akan diberikan, kemudian pilih lokasi penyerahan yang tersedia.",
    icon: "map-pin",
    highlighted: false,
  },
  {
    id: "barang-konfirmasi",
    title: "Konfirmasi Donasi",
    description:
      "Periksa kembali barang dan lokasi penyerahan, lalu konfirmasi donasi melalui Dondu.",
    icon: "check-circle",
    highlighted: true,
  },
  {
    id: "barang-serahkan",
    title: "Serahkan Barang",
    description:
      "Bawa barang ke lokasi yang telah ditentukan sesuai jadwal dan informasi yang diberikan.",
    icon: "hand",
    highlighted: false,
  },
  {
    id: "barang-diterima",
    title: "Donasi Diterima",
    description:
      "Setelah barang diterima dan diverifikasi, status donasi akan diperbarui dan dapat dipantau melalui Dondu.",
    icon: "badge-check",
    highlighted: true,
  },
];
