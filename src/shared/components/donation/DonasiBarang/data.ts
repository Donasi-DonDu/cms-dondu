import type {
  CategoryDef,
  CategoryId,
  FieldDef,
  HandoverLocation,
  Step,
  StepTitle,
  TimelineStep,
} from "./types";

export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

export const SATUAN_OPTIONS = ["Pcs", "Lusin", "Kardus", "Paket"];

export const KONDISI_KEMASAN_OPTIONS = [
  "Utuh dan Tersegel",
  "Utuh tanpa Segel",
  "Rusak Ringan",
  "Rusak Berat",
];

export const DISCLAIMER =
  "Dengan mengirimkan donasi barang melalui Dondu, kamu menyatakan bahwa barang yang didonasikan sesuai dengan ketentuan dan kebijakan donasi yang berlaku.";

export const CATEGORIES: CategoryDef[] = [
  { id: "makanan", label: "Makanan Instan", description: "Diprioritaskan untuk kebutuhan konsumsi di posko.", example: "Contoh: mi instan, makanan kemasan", rules: ["Minimum 1 kardus.", "Kemasan utuh, masih baik, tidak rusak.", "Belum kedaluwarsa."] },
  { id: "minuman", label: "Minuman", description: "Barang harus mudah disimpan dan siap digunakan.", example: "Contoh: air mineral, minuman kemasan", rules: ["Minimum 1 kardus.", "Kemasan utuh, masih baik, tidak rusak.", "Belum kedaluwarsa."] },
  { id: "pakaian", label: "Pakaian", description: "Dapat digunakan untuk membantu kebutuhan penerima di posko.", example: "Contoh: baju dan pakaian layak pakai", rules: ["Minimum 1 pcs.", "Bersih, layak pakai, tidak sobek, tidak bernoda berat, dan tidak rusak.", "Ukuran dan jenis pakaian dapat dicantumkan pada detail barang."] },
  { id: "kebersihan", label: "Kebutuhan Kebersihan", description: "Diprioritaskan untuk kebutuhan konsumsi di posko.", example: "Contoh: sabun, sampo, pasta gigi", rules: ["Minimum 1 kardus.", "Kemasan utuh, masih baik, tidak rusak.", "Belum kedaluwarsa."] },
  { id: "sekolah", label: "Perlengkapan Sekolah", description: "Perlengkapan untuk mendukung kegiatan belajar.", example: "Contoh: buku tulis, alat tulis", rules: ["Minimum 1 pcs.", "Kondisi baik dan siap digunakan."] },
  { id: "bayi", label: "Perlengkapan Bayi", description: "Kebutuhan dasar bayi dalam kondisi layak.", example: "Contoh: popok, tisu bayi", rules: ["Minimum 1 paket.", "Kemasan utuh dan belum kedaluwarsa."] },
  { id: "kesehatan", label: "Produk Kesehatan", description: "Produk kesehatan yang aman dan belum kedaluwarsa.", example: "Contoh: masker, perlengkapan P3K", rules: ["Minimum 1 paket.", "Kemasan utuh dan belum kedaluwarsa."] },
  { id: "elektronik", label: "Elektronik Kecil", description: "Elektronik kecil yang masih berfungsi dan aman digunakan.", example: "Contoh: senter, kabel pengisi daya", rules: ["Minimum 1 pcs.", "Berfungsi baik dan tidak rusak."] },
  { id: "lainnya", label: "Lainnya", description: "Barang lain sesuai kebutuhan campaign.", example: "Pastikan barang diterima oleh campaign.", rules: ["Kondisi baik dan layak digunakan."] },
];

/** Daftar field tiap kategori — kategori tertentu punya tambahan tanggal kadaluwarsa. */
export const CATEGORY_FIELDS: Record<CategoryId, FieldDef[]> = {
  pakaian: [
    {
      key: "nama",
      label: "Nama / Jenis Produk",
      kind: "text",
      placeholder: "Contoh: Kaos, Kemeja dll",
    },
    {
      key: "gender",
      label: "Jenis Kelamin / Pengguna",
      kind: "select",
      options: ["Laki-laki", "Perempuan", "Unisex"],
      defaultValue: "Unisex",
    },
    { key: "jumlah", label: "Jumlah", kind: "number", defaultValue: "1" },
    {
      key: "ukuran",
      label: "Ukuran Baju",
      kind: "select",
      options: ["XS", "S", "M", "L", "XL", "XXL"],
      defaultValue: "XS",
    },
    {
      key: "satuan",
      label: "Satuan",
      kind: "select",
      options: SATUAN_OPTIONS,
      defaultValue: "Lusin",
    },
    {
      key: "kemasan",
      label: "Kondisi Kemasan",
      kind: "select",
      options: KONDISI_KEMASAN_OPTIONS,
      defaultValue: "Utuh dan Tersegel",
    },
    {
      key: "fisik",
      label: "Kelengkapan dan Kondisi Fisik",
      kind: "textarea",
      placeholder: "Contoh: pakaian bersih, tidak berlubang, tidak ada noda.",
    },
    { key: "foto", label: "Foto Barang", kind: "photo" },
  ],
  kebersihan: [
    {
      key: "nama",
      label: "Nama / Jenis Produk",
      kind: "text",
      placeholder: "Contoh: Sabun mandi",
    },
    {
      key: "merek",
      label: "Merek Produk",
      kind: "text",
      placeholder: "Contoh: Nuvo",
    },
    { key: "jumlah", label: "Jumlah", kind: "number", defaultValue: "1" },
    {
      key: "satuan",
      label: "Satuan",
      kind: "select",
      options: SATUAN_OPTIONS,
      defaultValue: "Kardus",
    },
    {
      key: "kadaluwarsa",
      label: "Tanggal Kadaluwarsa",
      kind: "date",
      hint: "Pastikan produk masih memiliki masa simpan yang memadai saat diserahkan.",
    },
    {
      key: "kemasan",
      label: "Kondisi Kemasan",
      kind: "select",
      options: KONDISI_KEMASAN_OPTIONS,
      defaultValue: "Utuh dan Tersegel",
    },
    {
      key: "keterangan",
      label: "Keterangan Produk",
      kind: "textarea",
      placeholder:
        "Tuliskan varian/rasa, ukuran kemasan, isi per kemasan, atau keterangan lain yang relevan",
    },
    { key: "foto", label: "Foto Barang", kind: "photo" },
  ],
  makanan: [
    {
      key: "nama",
      label: "Nama / Jenis Produk",
      kind: "text",
      placeholder: "Contoh: Mie instan, beras",
    },
    {
      key: "merek",
      label: "Merek Produk",
      kind: "text",
      placeholder: "Contoh: Indomile",
    },
    { key: "jumlah", label: "Jumlah", kind: "number", defaultValue: "1" },
    {
      key: "satuan",
      label: "Satuan",
      kind: "select",
      options: SATUAN_OPTIONS,
      defaultValue: "Kardus",
    },
    {
      key: "kadaluwarsa",
      label: "Tanggal Kadaluwarsa",
      kind: "date",
      hint: "Pastikan produk masih memiliki masa simpan yang memadai saat diserahkan.",
    },
    {
      key: "kemasan",
      label: "Kondisi Kemasan",
      kind: "select",
      options: KONDISI_KEMASAN_OPTIONS,
      defaultValue: "Utuh dan Tersegel",
    },
    {
      key: "keterangan",
      label: "Keterangan Produk",
      kind: "textarea",
      placeholder:
        "Tuliskan varian/rasa, ukuran kemasan, isi per kemasan, atau keterangan lain yang relevan",
    },
    { key: "foto", label: "Foto Barang", kind: "photo" },
  ],
  minuman: [
    { key: "nama", label: "Nama / Jenis Produk", kind: "text", placeholder: "Contoh: Air mineral" },
    { key: "merek", label: "Merek Produk", kind: "text", placeholder: "Contoh: merek produk" },
    { key: "jumlah", label: "Jumlah", kind: "number", defaultValue: "1" },
    { key: "satuan", label: "Satuan", kind: "select", options: SATUAN_OPTIONS, defaultValue: "Kardus" },
    { key: "kadaluwarsa", label: "Tanggal Kadaluwarsa", kind: "date" },
    { key: "kemasan", label: "Kondisi Kemasan", kind: "select", options: KONDISI_KEMASAN_OPTIONS, defaultValue: "Utuh dan Tersegel" },
    { key: "foto", label: "Foto Barang", kind: "photo" },
  ],
  sekolah: [
    {
      key: "nama",
      label: "Nama / Jenis Produk",
      kind: "text",
      placeholder: "Contoh: Buku tulis, seragam, alat tulis",
    },
    { key: "jumlah", label: "Jumlah", kind: "number", defaultValue: "1" },
    {
      key: "satuan",
      label: "Satuan",
      kind: "select",
      options: SATUAN_OPTIONS,
      defaultValue: "Pcs",
    },
    {
      key: "kemasan",
      label: "Kondisi Kemasan",
      kind: "select",
      options: KONDISI_KEMASAN_OPTIONS,
      defaultValue: "Utuh dan Tersegel",
    },
    {
      key: "catatan",
      label: "Catatan",
      kind: "textarea",
      placeholder: "Tuliskan catatan tambahan mengenai barang",
    },
    { key: "foto", label: "Foto Barang", kind: "photo" },
  ],
  bayi: [
    {
      key: "nama",
      label: "Nama / Jenis Produk",
      kind: "text",
      placeholder: "Contoh: Popok, baby wipe, susu formula",
    },
    { key: "jumlah", label: "Jumlah", kind: "number", defaultValue: "1" },
    {
      key: "satuan",
      label: "Satuan",
      kind: "select",
      options: SATUAN_OPTIONS,
      defaultValue: "Pcs",
    },
    {
      key: "kemasan",
      label: "Kondisi Kemasan",
      kind: "select",
      options: KONDISI_KEMASAN_OPTIONS,
      defaultValue: "Utuh dan Tersegel",
    },
    {
      key: "catatan",
      label: "Catatan",
      kind: "textarea",
      placeholder: "Tuliskan catatan tambahan mengenai barang",
    },
    { key: "foto", label: "Foto Barang", kind: "photo" },
  ],
  kesehatan: [
    {
      key: "nama",
      label: "Nama / Jenis Produk",
      kind: "text",
      placeholder: "Contoh: Masker, vitamin, hand sanitizer",
    },
    {
      key: "merek",
      label: "Merek Produk",
      kind: "text",
      placeholder: "Contoh: Merk bebas",
    },
    { key: "jumlah", label: "Jumlah", kind: "number", defaultValue: "1" },
    {
      key: "satuan",
      label: "Satuan",
      kind: "select",
      options: SATUAN_OPTIONS,
      defaultValue: "Pcs",
    },
    {
      key: "kadaluwarsa",
      label: "Tanggal Kadaluwarsa",
      kind: "date",
      hint: "Pastikan produk masih memiliki masa simpan yang memadai saat diserahkan.",
    },
    {
      key: "catatan",
      label: "Catatan",
      kind: "textarea",
      placeholder: "Tuliskan catatan tambahan mengenai barang",
    },
    { key: "foto", label: "Foto Barang", kind: "photo" },
  ],
  elektronik: [
    {
      key: "nama",
      label: "Nama / Jenis Produk",
      kind: "text",
      placeholder: "Contoh: Kipas angin, lampu, radio",
    },
    {
      key: "merek",
      label: "Merek",
      kind: "text",
      placeholder: "Contoh: Panasonic",
    },
    { key: "jumlah", label: "Jumlah", kind: "number", defaultValue: "1" },
    {
      key: "satuan",
      label: "Satuan",
      kind: "select",
      options: SATUAN_OPTIONS,
      defaultValue: "Pcs",
    },
    {
      key: "fungsi",
      label: "Kondisi Fungsi",
      kind: "select",
      options: [
        "Berfungsi Normal",
        "Berfungsi Sebagian",
        "Tidak Berfungsi",
      ],
      defaultValue: "Berfungsi Normal",
    },
    {
      key: "fisik",
      label: "Kondisi Fisik",
      kind: "textarea",
      placeholder: "Contoh: goresan ringan pada bodi, kabel utuh.",
    },
    { key: "foto", label: "Foto Barang", kind: "photo" },
  ],
  lainnya: [
    {
      key: "nama",
      label: "Nama / Jenis Produk",
      kind: "text",
      placeholder: "Contoh: perlengkapan ibadah, alat rumah tangga",
    },
    { key: "jumlah", label: "Jumlah", kind: "number", defaultValue: "1" },
    {
      key: "satuan",
      label: "Satuan",
      kind: "select",
      options: SATUAN_OPTIONS,
      defaultValue: "Pcs",
    },
    {
      key: "deskripsi",
      label: "Deskripsi",
      kind: "textarea",
      placeholder: "Tuliskan deskripsi singkat mengenai barang",
    },
    { key: "foto", label: "Foto Barang", kind: "photo" },
  ],
};

/** Data lokasi penyerahan dijalankan lokal di modal agar `shared` tidak mengimpor `features`. */
export const HANDOVER_LOCATIONS: HandoverLocation[] = [
  {
    id: "posko-1",
    name: "Posko Karthula - Probolinggo",
    address: "Jl. Raya Panglima Sudirman",
    time: "08.00 - 17.00 WIB",
    distance: "± 1,8 km",
  },
  {
    id: "posko-2",
    name: "Posko Karthula - Probolinggo",
    address: "Jl. Raya Panglima Sudirman",
    time: "08.00 - 17.00 WIB",
    distance: "± 1,8 km",
  },
  {
    id: "posko-3",
    name: "Posko Karthula - Probolinggo",
    address: "Jl. Raya Panglima Sudirman",
    time: "08.00 - 17.00 WIB",
    distance: "± 1,8 km",
  },
  {
    id: "posko-4",
    name: "Posko Karthula - Probolinggo",
    address: "Jl. Raya Panglima Sudirman",
    time: "08.00 - 17.00 WIB",
    distance: "± 1,8 km",
  },
];

export const STEP_TITLES: Record<Step, StepTitle> = {
  1: {
    title: "Donasi Barang",
    desc: "Pilih kategori barang yang ingin kamu donasikan untuk disalurkan.",
  },
  2: {
    title: "Lengkapi Detail Barang",
    desc: "Isi data barang sesuai kategori yang sudah kamu pilih.",
  },
  3: {
    title: "Pilih Lokasi Penyerahan",
    desc: "Tentukan lokasi terdekat untuk menyerahkan barang donasi kamu.",
  },
  4: {
    title: "Donasi Barang Berhasil Diajukan",
    desc: "",
  },
};

/** Urutan status penyerahan pada langkah sukses — waktu & status aktif diisi saat render. */
export const TIMELINE_STEPS: TimelineStep[] = [
  {
    title: "Menunggu Penyerahan",
    desc: "Barang masih berada pada pendonasi. Silakan bawa barang ke lokasi penyerahan yang telah dipilih.",
  },
  {
    title: "Diterima Penggalang",
    desc: "Petugas memverifikasi barang melalui kode donasi atau QR saat barang diserahkan.",
  },
  {
    title: "Dalam Penyaluran",
    desc: "Barang yang telah diterima dipersiapkan dan dibawa menuju penerima manfaat.",
  },
  {
    title: "Diserahkan kepada Penerima",
    desc: "Penggalang mengonfirmasi penyerahan dan mengunggah dokumentasi sebagai bukti.",
  },
];

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

export function formatSubmittedAt(date: Date) {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()} · ${pad(date.getHours())}.${pad(date.getMinutes())} WIB`;
}
