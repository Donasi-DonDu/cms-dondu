export interface FundraiserChecklistItem {
  id: string;
  title: string;
  description: string;
}

export interface FundraiserTermsSection {
  id: string;
  heading: string;
  intro?: string;
  bullets?: string[];
  closing?: string;
}

export const FUNDRAISER_CHECKLIST_ITEMS: FundraiserChecklistItem[] = [
  {
    id: "email-aktif",
    title: "Email Aktif",
    description: "Digunakan untuk proses verifikasi akun.",
  },
  {
    id: "identitas-diri",
    title: "Identitas Diri",
    description: "Siapkan KTP yang masih berlaku dan dapat dibaca dengan jelas.",
  },
  {
    id: "verifikasi-wajah",
    title: "Verifikasi Wajah",
    description: "Wajah akan diverifikasi untuk mencocokkan identitas.",
  },
  {
    id: "rekening-bank",
    title: "Rekening Bank",
    description: "Gunakan rekening bank atas nama sendiri.",
  },
];

export const FUNDRAISER_TERMS_TITLE =
  "Syarat & Ketentuan Menjadi Penggalang Donasi Dondu";

export const FUNDRAISER_TERMS_INTRO =
  "Dengan mengajukan diri sebagai Penggalang Donasi di platform Dondu, Anda menyatakan telah membaca, memahami, dan menyetujui seluruh ketentuan berikut ini guna menjaga keamanan, transparansi, dan kepercayaan bersama.";

export const FUNDRAISER_TERMS_SECTIONS: FundraiserTermsSection[] = [
  {
    id: "persyaratan-pengajuan",
    heading: "1. Persyaratan Pengajuan",
    intro:
      "Calon Penggalang Donasi wajib memenuhi seluruh persyaratan dasar berikut sebelum mengajukan permohonan verifikasi akun:",
    bullets: [
      "Merupakan Warga Negara Indonesia (WNI) yang cakap hukum dan memiliki Kartu Tanda Penduduk (KTP) yang masih berlaku.",
      "Memiliki akun Dondu yang terdaftar menggunakan alamat email aktif dan dapat dihubungi.",
      "Bersedia melengkapi seluruh data diri serta dokumen pendukung yang diminta dalam proses pengajuan.",
    ],
  },
  {
    id: "verifikasi-identitas",
    heading: "2. Verifikasi Identitas",
    intro:
      "Untuk memastikan keabsahan setiap Penggalang Donasi, Dondu menerapkan tahapan verifikasi identitas meliputi:",
    bullets: [
      "Pengunggahan foto KTP asli yang masih berlaku dengan kondisi jelas, utuh, dan dapat dibaca tanpa rekayasa.",
      "Proses verifikasi wajah secara langsung untuk mencocokkan identitas pemilik akun dengan dokumen KTP yang diajukan.",
      "Konfirmasi alamat email serta nomor kontak aktif yang digunakan selama proses pengajuan.",
    ],
    closing:
      "Seluruh data identitas yang dikumpulkan hanya digunakan untuk keperluan verifikasi dan keamanan sesuai kebijakan privasi Dondu.",
  },
  {
    id: "kebenaran-informasi",
    heading: "3. Kebenaran Informasi",
    intro:
      "Calon Penggalang Donasi wajib menjamin kebenaran dan keaslian seluruh informasi yang disampaikan kepada Dondu, termasuk:",
    bullets: [
      "Data identitas pribadi, dokumen pendukung, serta informasi kontak yang sesuai dengan kondisi sebenarnya.",
      "Keterangan mengenai tujuan penggalangan donasi, kebutuhan penerima manfaat, maupun cerita campaign yang dibuat.",
      "Tidak memalsukan dokumen, menggunakan identitas pihak lain tanpa izin, atau menyampaikan informasi yang menyesatkan.",
    ],
    closing:
      "Penggalang Donasi bertanggung jawab penuh secara moral maupun hukum atas keakuratan setiap data yang diberikan.",
  },
  {
    id: "rekening-bank",
    heading: "4. Rekening Bank",
    intro:
      "Pengaturan rekening bank untuk keperluan pencairan donasi tunduk pada ketentuan berikut:",
    bullets: [
      "Rekening bank yang didaftarkan wajib berstatus aktif dan menggunakan nama pemilik yang sama persis dengan nama pada KTP.",
      "Rekening digunakan khusus untuk menerima pencairan donasi dari campaign yang telah diverifikasi dan disetujui oleh Dondu.",
      "Perubahan data rekening bank hanya dapat dilakukan setelah melalui proses verifikasi ulang oleh tim Dondu.",
    ],
    closing:
      "Dondu berhak menahan atau membatalkan pencairan donasi apabila ditemukan ketidaksesuaian antara data rekening dan identitas Penggalang Donasi.",
  },
  {
    id: "tanggung-jawab-penggalang-dana",
    heading: "5. Tanggung Jawab Penggalang Donasi",
    intro:
      "Setelah pengajuan disetujui dan campaign dipublikasikan, Penggalang Donasi berkewajiban untuk:",
    bullets: [
      "Mengelola serta menyalurkan seluruh donasi uang maupun barang tepat sasaran sesuai tujuan campaign yang diajukan.",
      "Menyampaikan laporan perkembangan penyaluran secara berkala, jujur, dan transparan kepada para donatur.",
      "Bekerja sama dengan tim Dondu apabila sewaktu-waktu diperlukan klarifikasi, dokumentasi tambahan, atau audit penyaluran.",
    ],
  },
  {
    id: "pemeriksaan-dan-penolakan",
    heading: "6. Pemeriksaan dan Penolakan",
    intro:
      "Dondu memiliki kewenangan penuh untuk melakukan evaluasi atas setiap pengajuan yang masuk, termasuk:",
    bullets: [
      "Melakukan pemeriksaan lanjutan atau meminta kelengkapan dokumen tambahan apabila data dinilai belum memenuhi standar verifikasi.",
      "Menunda atau menolak pengajuan menjadi Penggalang Donasi apabila ditemukan ketidaksesuaian dokumen atau informasi.",
      "Membekukan akun maupun menonaktifkan campaign yang terbukti melanggar hukum, menyalahgunakan donasi, atau melanggar ketentuan Dondu.",
    ],
    closing:
      "Keputusan pemeriksaan yang diambil oleh Dondu bertujuan melindungi kepentingan donatur, penerima manfaat, dan integritas platform.",
  },
  {
    id: "persetujuan",
    heading: "7. Persetujuan",
    intro:
      "Dengan mencentang kotak persetujuan dan menekan tombol lanjutkan verifikasi, Anda menyatakan bahwa seluruh informasi yang diisikan adalah benar serta menyetujui untuk terikat pada seluruh Syarat & Ketentuan Menjadi Penggalang Donasi Dondu.",
    closing:
      "Apabila di kemudian hari ditemukan ketidaksesuaian atau pelanggaran atas pernyataan ini, Anda bersedia menerima segala tindakan administratif maupun konsekuensi hukum sesuai peraturan perundang-undangan yang berlaku.",
  },
];
