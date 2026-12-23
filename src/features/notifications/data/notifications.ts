export interface NotificationItem {
  id: string | number;
  title: string;
  description: string;
  time: string;
  read: boolean;
  userId?: number | null;
  targetRole?: string | null;
  createdAt?: string;
  readAt?: string | null;
}

