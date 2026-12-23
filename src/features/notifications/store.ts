import { create } from "zustand";

import {
  getNotifications,
  invalidateNotificationsCache,
  markNotificationRead,
} from "@/features/notifications/api";
import type { NotificationItem } from "@/features/notifications/data/notifications";
import {
  ApiError,
  formatError,
  getAuthToken,
} from "@/shared/lib/api-client";
import { useAuthStore } from "@/shared/stores/authStore";

export type NotificationStatus = "idle" | "loading" | "error" | "success";

interface LoadOptions {
  force?: boolean;
}

interface NotificationsState {
  items: NotificationItem[];
  unreadCount: number;
  status: NotificationStatus;
  error: string;
  isMarking: boolean;
  load: (options?: LoadOptions) => Promise<void>;
  markAllRead: () => Promise<void>;
  markRead: (id: NotificationItem["id"]) => Promise<void>;
  reset: () => void;
}

function describeNotifError(err: unknown): string {
  return err instanceof ApiError && err.status === 401
    ? "Sesi sudah berakhir. Silakan masuk kembali."
    : formatError(err);
}

const IDLE_STATE = {
  items: [],
  unreadCount: 0,
  status: "idle" as const,
  error: "",
  isMarking: false,
};

export const useNotificationsStore = create<NotificationsState>(
  (set, get) => ({
    ...IDLE_STATE,

    load: async (options = {}) => {
      const token = getAuthToken();

      if (!token) {
        set(IDLE_STATE);
        return;
      }

      set({ status: "loading", error: "" });

      try {
        const result = await getNotifications(token, undefined, options);
        set({
          items: result.items,
          unreadCount: result.unreadCount,
          status: "success",
        });
      } catch (err) {
        set({ status: "error", error: describeNotifError(err) });
      }
    },

    markAllRead: async () => {
      const token = getAuthToken();
      const { items, unreadCount, isMarking } = get();
      const unreadItems = items.filter((item) => !item.read);

      if (!token || unreadItems.length === 0 || isMarking) return;

      const previousItems = items;
      const previousUnread = unreadCount;

      set({
        items: items.map((item) => ({ ...item, read: true })),
        unreadCount: 0,
        error: "",
        isMarking: true,
      });

      try {
        const results = await Promise.allSettled(
          unreadItems.map((item) => markNotificationRead(item.id, token)),
        );
        const failed = results.find((r) => r.status === "rejected");
        if (failed) throw (failed as PromiseRejectedResult).reason;
        invalidateNotificationsCache();
      } catch (err) {
        // Server menolak → kembalikan tampilan ke keadaan semula.
        set({
          items: previousItems,
          unreadCount: previousUnread,
          error: describeNotifError(err),
        });
      } finally {
        set({ isMarking: false });
      }
    },

    markRead: async (id) => {
      const token = getAuthToken();
      const { items, unreadCount } = get();
      const target = items.find((item) => item.id === id);

      if (!token || !target || target.read) return;

      const previousUnread = unreadCount;

      set({
        items: items.map((item) =>
          item.id === id ? { ...item, read: true } : item,
        ),
        unreadCount: Math.max(0, unreadCount - 1),
        error: "",
      });

      try {
        await markNotificationRead(id, token);
        invalidateNotificationsCache();
      } catch (err) {
        set({
          items: items.map((item) =>
            item.id === id ? { ...item, read: false } : item,
          ),
          unreadCount: previousUnread,
          error: describeNotifError(err),
        });
      }
    },

    reset: () => set(IDLE_STATE),
  }),
);

let lastAuthKey = "";

function syncWithAuth(): void {
  const user = useAuthStore.getState().user;
  const key = user ? `${user.id ?? ""}|${user.email ?? ""}` : "";

  if (key === lastAuthKey) return;
  lastAuthKey = key;

  if (key) {
    void useNotificationsStore.getState().load();
  } else {
    useNotificationsStore.getState().reset();
  }
}

useAuthStore.subscribe(syncWithAuth);
syncWithAuth();
