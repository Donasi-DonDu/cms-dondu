import type { ReactNode } from "react";

import { Icon } from "@/features/landing/components/shared/Icon";
import type { NotificationItem } from "@/features/notifications/data/notifications";

/** Dropdown mana yang sedang terbuka di navbar (hanya satu pada satu waktu). */
export type NavbarMenu = "notif" | "profile" | null;

/** Dua huruf awal dari nama pengguna, contoh "Budi Santoso" -> "BS". */
function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) return "?";

  const first = parts[0].charAt(0);
  const last = parts.length > 1 ? parts[parts.length - 1].charAt(0) : "";

  return (first + last).toUpperCase();
}

const PANEL_CLASS =
  "absolute top-[calc(100%+10px)] right-0 z-[60] max-w-[calc(100vw-32px)] overflow-hidden rounded-xl border border-line bg-white shadow-[0_8px_24px_rgba(0,0,0,0.12)]";

interface DropdownProps {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
}

/** Backdrop untuk klik-diluar + panel dropdown, mengikuti pola dropdown pencarian. */
function Dropdown({ isOpen, onClose, children }: DropdownProps) {
  if (!isOpen) return null;

  return (
    <>
      <button
        type="button"
        aria-label="Tutup menu"
        onClick={onClose}
        className="fixed inset-0 z-[55] cursor-default"
      />

      {children}
    </>
  );
}

interface NotificationBellProps {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  items: NotificationItem[];
  onMarkAllRead: () => void;
}

export function NotificationBell({
  isOpen,
  onOpen,
  onClose,
  items,
  onMarkAllRead,
}: NotificationBellProps) {
  const unreadCount = items.filter((item) => !item.read).length;

  return (
    <div className="relative">
      <button
        type="button"
        aria-label={
          unreadCount > 0
            ? `Notifikasi, ${unreadCount} belum dibaca`
            : "Notifikasi"
        }
        aria-expanded={isOpen}
        onClick={() => (isOpen ? onClose() : onOpen())}
        className="relative grid size-9 place-items-center rounded-full text-ink transition-colors hover:bg-brand-50 hover:text-brand-600"
      >
        <Icon name="bell" size={18} />

        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-red-500 ring-2 ring-white" />
        )}
      </button>

      <Dropdown isOpen={isOpen} onClose={onClose}>
        <div className={`${PANEL_CLASS} w-[300px]`}>
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">
              Notifikasi
            </p>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="text-[10px] font-medium text-brand-500 hover:text-brand-700"
              >
                Tandai semua dibaca
              </button>
            )}
          </div>

          {items.length > 0 ? (
            <div className="max-h-[300px] overflow-y-auto">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-3 border-b border-line/60 px-4 py-3 last:border-b-0 hover:bg-soft"
                >
                  <span
                    className={[
                      "grid size-8 shrink-0 place-items-center rounded-full",
                      item.read
                        ? "bg-soft text-muted"
                        : "bg-brand-50 text-brand-600",
                    ].join(" ")}
                  >
                    <Icon name="bell" size={14} />
                  </span>

                  <div className="min-w-0">
                    <p
                      className={[
                        "text-[12px] leading-snug",
                        item.read ? "text-ink/70" : "font-medium text-ink",
                      ].join(" ")}
                    >
                      {item.title}
                    </p>

                    <p className="mt-0.5 text-[11px] leading-relaxed text-muted">
                      {item.description}
                    </p>

                    <p className="mt-1 text-[10px] text-muted/80">
                      {item.time}
                    </p>
                  </div>

                  {!item.read && (
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brand-500" />
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="px-4 py-5 text-center text-[11px] text-muted">
              Belum ada notifikasi.
            </p>
          )}
        </div>
      </Dropdown>
    </div>
  );
}

interface ProfileMenuProps {
  name: string;
  email?: string;
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  onLogout: () => void;
}

export function ProfileMenu({
  name,
  email,
  isOpen,
  onOpen,
  onClose,
  onLogout,
}: ProfileMenuProps) {
  const initials = getInitials(name);

  return (
    <div className="relative">
      <button
        type="button"
        aria-label={`Menu profil ${name}`}
        aria-expanded={isOpen}
        onClick={() => (isOpen ? onClose() : onOpen())}
        className="grid size-9 place-items-center rounded-full bg-brand-500 text-[12px] font-semibold text-white transition-colors hover:bg-brand-600"
      >
        {initials}
      </button>

      <Dropdown isOpen={isOpen} onClose={onClose}>
        <div className={`${PANEL_CLASS} w-[236px]`}>
          <div className="flex items-center gap-3 border-b border-line px-4 py-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-500 text-[12px] font-semibold text-white">
              {initials}
            </span>

            <div className="min-w-0">
              <p className="truncate text-[13px] font-medium text-ink">
                {name}
              </p>

              {email && (
                <p className="truncate text-[11px] text-muted">{email}</p>
              )}
            </div>
          </div>

          <div className="p-2">
            <button
              type="button"
              onClick={onLogout}
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-[12px] font-medium text-red-500 hover:bg-red-50"
            >
              <Icon name="log-out" size={15} />
              Keluar
            </button>
          </div>
        </div>
      </Dropdown>
    </div>
  );
}
