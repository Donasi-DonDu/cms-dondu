import type {
  FundraiseProcessStep,
  FundraiseStepItem,
  PreparationChecklist,
} from "@/features/how-to-fundraise/types";

export const HERO_CARD_MOCKUP = {
  image: "/landing/karhutla.jpg",
  daysLeft: "7 Hari Lagi",
  title: "Di Saat Karhutla Membutuhkan, Bantuan Kita Menjadi Harapan",
  excerpt:
    "Karhutla sedang berada dalam kondisi yang membutuhkan perhatian dan bantuan dari berbagai pihak. Di sejumlah posko, kebutuhan masih terus berdatangan dan belum seluruhnya dapat terpenuhi.",
  organizer: "Tim Relawan Kalimantan",
  raised: "Rp 100,2 jt",
  target: "dari Rp 200,2 jt",
  progressPercent: 50,
  progressLabel: "50% tercapai",
  donorsLabel: "1.000 donatur",
} as const;

export const FUNDRAISE_STEPS: FundraiseStepItem[] = [
  {
    id: "daftar-penggalang",
    title: "Daftar sebagai Penggalang Dana",
    description:
      "Daftar diri sebagai penggalang dengan mengisi informasi dan kelengkapan yang diminta sesuai ketentuan yang berlaku.",
  },
  {
    id: "verifikasi-akun",
    title: "Verifikasi Akun",
    description:
      "Pengajuan akun akan diperiksa hingga status akun siap digunakan untuk membuat campaign.",
  },
  {
    id: "buat-campaign",
    title: "Buat Campaign",
    description:
      "Isi informasi, cerita, target, serta rincian kebutuhan campaign yang dibutuhkan.",
  },
  {
    id: "campaign-diverifikasi",
    title: "Campaign Diverifikasi",
    description:
      "Detail campaign akan diperiksa terlebih dahulu sebelum dapat ditampilkan kepada calon donatur.",
  },
  {
    id: "campaign-dipublikasikan",
    title: "Campaign Dipublikasikan",
    description:
      "Setelah disetujui, campaign akan tampil dan dapat mulai menerima dukungan.",
  },
  {
    id: "kelola-laporkan",
    title: "Kelola & Laporkan",
    description:
      "Pantau donasi yang masuk, kelola penyaluran, dan perbarui laporan agar donatur dapat memantau perkembangan.",
  },
];

export const FUNDRAISE_PROCESS_STEPS: FundraiseProcessStep[] = [
  { id: "daftar", label: "Daftar", highlighted: false },
  { id: "verifikasi-akun", label: "Verifikasi Akun", highlighted: true },
  { id: "buat-campaign", label: "Buat Campaign", highlighted: false },
  {
    id: "verifikasi-campaign",
    label: "Verifikasi Campaign",
    highlighted: true,
  },
  { id: "publikasikan", label: "Publikasikan", highlighted: false },
];

export const PREPARATION_CHECKLISTS: PreparationChecklist[] = [
  {
    id: "pendaftaran-penggalang",
    title: "Untuk Pendaftaran Penggalang Dana",
    intro:
      "Data yang digunakan untuk proses verifikasi harus diisi dengan benar dan dapat dipertanggungjawabkan:",
    items: [
      "Data diri sesuai identitas",
      "Nomor kontak yang aktif",
      "Informasi rekening untuk kebutuhan pencairan",
      "Persetujuan terhadap syarat dan ketentuan Dondu",
    ],
  },
  {
    id: "membuat-campaign",
    title: "Untuk Membuat Campaign",
    intro:
      "Campaign perlu menjelaskan kebutuhan secara lengkap agar calon donatur dapat memahami bantuan yang dibutuhkan:",
    items: [
      "Judul dan cerita campaign",
      "Kategori kebutuhan",
      "Target dan batas waktu",
      "Jenis donasi uang, barang, atau keduanya",
      "Informasi kebutuhan barang dalam bentuk yang diperlukan",
    ],
  },
];

export const PREPARATION_NOTICE =
  "Dondu melakukan verifikasi akun maupun pengajuan campaign untuk memastikan kesesuaian data, kejelasan informasi, dan kepercayaan bersama.";
