import { useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";

import "@/features/account/styles/account.css";

import { Icon } from "@/shared/components/ui/Icon";
import type { NotificationItem } from "@/features/notifications/data/notifications";
import {
  getUserInitials,
  PROFILE_PRIMARY_LINKS,
  PROFILE_SECONDARY_LINKS,
} from "@/app/layouts/navbarMenuData";

const PANEL_CLASS =
  "account-dropdown-in absolute top-[calc(100%+10px)] right-0 z-[60] max-w-[calc(100vw-24px)] overflow-hidden rounded-xl border border-line bg-white shadow-[0_8px_24px_rgba(0,0,0,0.12)]";

interface DropdownProps {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
}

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

export type NotificationStatus = "idle" | "loading" | "error" | "success";

interface NotificationBellProps {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  items: NotificationItem[];
  unreadCount?: number;
  status?: NotificationStatus;
  error?: string;
  isMarking?: boolean;
  onMarkAllRead: () => void;
  onMarkRead?: (id: NotificationItem["id"]) => void;
  onRetry?: () => void;
}

export function NotificationBell({
  isOpen,
  onOpen,
  onClose,
  items,
  unreadCount,
  status = "idle",
  error,
  isMarking = false,
  onMarkAllRead,
  onMarkRead,
  onRetry,
}: NotificationBellProps) {
  const count = unreadCount ?? items.filter((item) => !item.read).length;
  const isBusy = status === "loading" || status === "error";

  return (
    <div className="relative">
      <button
        type="button"
        aria-label={
          count > 0 ? `Notifikasi, ${count} belum dibaca` : "Notifikasi"
        }
        aria-expanded={isOpen}
        onClick={() => (isOpen ? onClose() : onOpen())}
        className="account-bell-hover relative grid size-9 place-items-center rounded-full text-ink transition-all duration-200 hover:bg-brand-50 hover:text-brand-600 active:scale-95"
      >
        <Icon name="bell" size={18} className="account-bell-icon" />

        {count > 0 && (
          <span className="pointer-events-none absolute top-1.5 right-1.5 flex size-2">
            <span
              aria-hidden="true"
              className="account-dot-ping absolute inset-0 rounded-full bg-[#ff0000]"
            />
            <span className="relative size-2 rounded-full bg-[#ff0000] ring-2 ring-white" />
          </span>
        )}
      </button>

      <Dropdown isOpen={isOpen} onClose={onClose}>
        <div className={`${PANEL_CLASS} w-[300px]`}>
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">
              Notifikasi
            </p>

            {count > 0 && !isBusy && (
              <button
                type="button"
                onClick={onMarkAllRead}
                disabled={isMarking}
                className="text-[10px] font-medium text-brand-500 hover:text-brand-700 disabled:opacity-60"
              >
                {isMarking ? "Memproses..." : "Tandai semua dibaca"}
              </button>
            )}
          </div>

          {status === "loading" ? (
            <p className="px-4 py-5 text-center text-[11px] text-muted">
              Memuat notifikasi...
            </p>
          ) : status === "error" ? (
            <div className="px-4 py-5 text-center">
              <p className="text-[11px] leading-relaxed text-muted">
                {error || "Gagal memuat notifikasi."}
              </p>

              {onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="mt-2 text-[11px] font-medium text-brand-500 hover:text-brand-700"
                >
                  Coba lagi
                </button>
              )}
            </div>
          ) : (
            <>
              {error && (
                <div className="flex items-center justify-between gap-3 border-b border-line bg-red-50 px-4 py-2">
                  <p className="text-[11px] leading-relaxed text-red-600">
                    {error}
                  </p>

                  {onRetry && (
                    <button
                      type="button"
                      onClick={onRetry}
                      className="shrink-0 text-[11px] font-medium text-red-600 underline hover:text-red-700"
                    >
                      Muat ulang
                    </button>
                  )}
                </div>
              )}

              {items.length > 0 ? (
                <div className="max-h-[300px] overflow-y-auto">
                  {items.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        if (!item.read) onMarkRead?.(item.id);
                      }}
                      disabled={item.read}
                      className="flex w-full gap-3 border-b border-line/60 px-4 py-3 text-left last:border-b-0 hover:bg-soft disabled:cursor-default"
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
                            item.read
                              ? "text-ink/70"
                              : "font-medium text-ink",
                          ].join(" ")}
                        >
                          {item.title}
                        </p>

                        {item.description && (
                          <p className="mt-0.5 text-[11px] leading-relaxed text-muted">
                            {item.description}
                          </p>
                        )}

                        {item.time && (
                          <p className="mt-1 text-[10px] text-muted/80">
                            {item.time}
                          </p>
                        )}
                      </div>

                      {!item.read && (
                        <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brand-500" />
                      )}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="px-4 py-5 text-center text-[11px] text-muted">
                  Belum ada notifikasi.
                </p>
              )}
            </>
          )}
        </div>
      </Dropdown>
    </div>
  );
}

interface ProfileMenuProps {
  name: string;
  email?: string;
  avatar?: string | null;
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  onLogout: () => void;
  onNavigate?: (to: string) => void;
}

export function ProfileMenu({
  name,
  avatar,
  isOpen,
  onOpen,
  onClose,
  onLogout,
  onNavigate,
}: ProfileMenuProps) {
  const navigate = useNavigate();
  const initials = getUserInitials(name);
  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null);
  const showAvatar = Boolean(avatar) && failedAvatarUrl !== avatar;

  const handleNavigate = (to: string) => {
    onClose();
    if (onNavigate) {
      onNavigate(to);
    } else {
      navigate(to);
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        aria-label={`Menu profil ${name}`}
        aria-expanded={isOpen}
        onClick={() => (isOpen ? onClose() : onOpen())}
        className="grid size-9 place-items-center overflow-hidden rounded-full bg-black/[0.06] text-[13px] font-bold text-brand-500 transition-all duration-200 hover:scale-105 hover:bg-[#edf9f6] hover:ring-2 hover:ring-brand-500/25 active:scale-95 sm:size-10"
      >
        {showAvatar ? (
          <img
            src={avatar ?? undefined}
            alt=""
            className="size-full object-cover"
            onError={() => setFailedAvatarUrl(avatar ?? null)}
          />
        ) : (
          initials
        )}
      </button>

      <Dropdown isOpen={isOpen} onClose={onClose}>
        <div className="account-dropdown-in absolute top-[calc(100%+10px)] right-0 z-[60] w-[330px] max-w-[calc(100vw-32px)] overflow-hidden rounded-[8px] border border-line/60 bg-white shadow-[0_4px_4px_rgba(0,0,0,0.25)] sm:w-[377px]">
          <div className="flex items-center gap-3.5 px-6 py-4">
            <span className="grid size-[50px] shrink-0 place-items-center overflow-hidden rounded-full bg-black/[0.06] text-[15px] font-bold text-brand-500">
              {showAvatar ? (
                <img
                  src={avatar ?? undefined}
                  alt=""
                  className="size-full object-cover"
                  onError={() => setFailedAvatarUrl(avatar ?? null)}
                />
              ) : (
                initials
              )}
            </span>

            <div className="min-w-0">
              <p className="truncate text-[14px] leading-snug font-bold text-black">
                {name}
              </p>
              <p className="truncate text-[12px] font-light text-black/80">
                Pendonasi · Akun Terverifikasi
              </p>
            </div>
          </div>

          <div className="border-t border-black/20" />

          <div className="flex flex-col gap-0.5 px-3 py-2.5">
            {PROFILE_PRIMARY_LINKS.map((item) => (
              <button
                key={item.to}
                type="button"
                onClick={() => handleNavigate(item.to)}
                className="group flex w-full items-center gap-4 rounded-[5px] px-3 py-2 text-left text-[12px] font-light text-black transition-all duration-200 hover:translate-x-1 hover:bg-[#edf9f6]"
              >
                <Icon
                  name={item.icon}
                  size={17}
                  className="shrink-0 text-brand-500 transition-transform duration-200 group-hover:scale-110"
                />
                <span className="truncate">{item.label}</span>
              </button>
            ))}
          </div>

          <div className="border-t border-black/20" />

          <div className="flex flex-col gap-0.5 px-3 py-2.5">
            {PROFILE_SECONDARY_LINKS.map((item) => (
              <button
                key={item.to}
                type="button"
                onClick={() => handleNavigate(item.to)}
                className="group flex w-full items-center gap-4 rounded-[5px] px-3 py-2 text-left text-[12px] font-light text-black transition-all duration-200 hover:translate-x-1 hover:bg-[#edf9f6]"
              >
                <Icon
                  name={item.icon}
                  size={17}
                  className="shrink-0 text-brand-500 transition-transform duration-200 group-hover:scale-110"
                />
                <span className="truncate">{item.label}</span>
              </button>
            ))}

            <button
              type="button"
              onClick={() => {
                onClose();
                onLogout();
              }}
              className="group flex w-full items-center gap-4 rounded-[5px] px-3 py-2 text-left text-[12px] font-light text-black/35 transition-all duration-200 hover:translate-x-1 hover:bg-[#edf9f6] hover:text-[#ff0000]"
            >
              <Icon
                name="log-out"
                size={17}
                className="shrink-0 transition-transform duration-200 group-hover:scale-110"
              />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </Dropdown>
    </div>
  );
}
