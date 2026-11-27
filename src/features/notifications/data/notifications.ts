export interface NotificationItem {
  id: number;
  title: string;
  description: string;
  time: string;
  read: boolean;
}

/**
 * Data contoh untuk dropdown notifikasi di navbar.
 * Sementara masih statis; saat endpoint notifikasi tersedia,
 * cukup ganti pemakaian konstanta ini dengan hasil fetch.
 */
export const PLACEHOLDER_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 1,
    title: "Donasi berhasil",
    description:
      "Donasi Rp150.000 untuk Paket Sembako Anak Yatim sudah dikonfirmasi.",
    time: "5 menit lalu",
    read: false,
  },
  {
    id: 2,
    title: "Kampanye mendekati target",
    description:
      "Penggalangan Beasiswa Anak Pedesaan sudah mencapai 75% dari target.",
    time: "2 jam lalu",
    read: false,
  },
  {
    id: 3,
    title: "Laporan donasi tersedia",
    description:
      "Laporan penggunaan dana Rehabilitasi Posyandu bulan ini sudah terbit.",
    time: "Kemarin",
    read: true,
  },
  {
    id: 4,
    title: "Pengingat",
    description: "Donasi bulanan Anda dijadwalkan ulang besok pukul 09.00.",
    time: "3 hari lalu",
    read: true,
  },
];
