export interface NotificationItem {
  id: string | number;
  title: string;
  description: string;
  time: string;
  read: boolean;
  userId?: number | null;
  targetRole?: string | null;
  /** Waktu pembuatan asli (ISO string / unix ts), untuk kebutuhan presisi waktu. */
  createdAt?: string;
  /** Waktu terakhir notifikasi ditandai dibaca, null/undefined bila belum. */
  readAt?: string | null;
}

