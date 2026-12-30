import { useEffect, useRef, useState } from "react";

import { AccountShell } from "@/features/account/components/AccountShell";
import {
  DEFAULT_NOTIFICATION_PREFERENCES,
  getNotificationPreferences,
  updateNotificationPreferences,
  type NotificationPreferences,
} from "@/features/account/api/notificationPreferencesApi";
import { Icon } from "@/shared/components/ui/Icon";
import type { IconName } from "@/shared/types";

const STORAGE_KEY = "dondu-notification-settings";

type PreferenceKey = keyof NotificationPreferences;
type PendingKey = PreferenceKey | "reset";

const NOTIFICATION_SECTIONS: {
  id: string;
  title: string;
  items: {
    key: PreferenceKey;
    title: string;
    description: string;
    icon: IconName;
  }[];
}[] = [
  {
    id: "donasi",
    title: "Donasi",
    items: [
      {
        key: "money_donation_status",
        title: "Notifikasi Status Donasi Uang",
        description:
          "Pemberitahuan konfirmasi pembayaran, status verifikasi transaksi, dan tanda terima donasi uang.",
        icon: "wallet",
      },
      {
        key: "item_donation_status",
        title: "Notifikasi Status Donasi Barang",
        description:
          "Pemberitahuan konfirmasi, status verifikasi, dan pembaruan pengiriman donasi barang.",
        icon: "package",
      },
    ],
  },
  {
    id: "campaign",
    title: "Campaign",
    items: [
      {
        key: "campaign_updates",
        title: "Pembaruan Campaign",
        description:
          "Pembaruan progres dana terkumpul dan kabar terbaru dari campaign yang kamu ikuti.",
        icon: "progress-check",
      },
      {
        key: "saved_campaign_reminders",
        title: "Pengingat Campaign Tersimpan",
        description:
          "Pengingat batas waktu dan perkembangan untuk campaign yang kamu tandai.",
        icon: "bookmark",
      },
    ],
  },
  {
    id: "penggalang-dana",
    title: "Penggalang Dana",
    items: [
      {
        key: "fundraiser_status_changes",
        title: "Perubahan Status Pengajuan",
        description:
          "Pemberitahuan saat status pengajuan penggalang dana berubah, seperti disetujui atau ditolak.",
        icon: "badge-check",
      },
      {
        key: "fundraiser_revision_requests",
        title: "Permintaan Revisi Pengajuan",
        description:
          "Pemberitahuan bila pengajuan penggalang dana perlu diperbaiki atau dilengkapi.",
        icon: "file-text",
      },
      {
        key: "fundraiser_reminders",
        title: "Pengingat Penggalang Dana",
        description:
          "Pengingat tahapan dan tenggat proses pengajuan penggalang dana.",
        icon: "clock",
      },
    ],
  },
  {
    id: "keamanan-akun",
    title: "Keamanan Akun",
    items: [
      {
        key: "login_activity",
        title: "Aktivitas Masuk Akun",
        description:
          "Pemberitahuan setiap ada aktivitas masuk ke akun DonDu kamu.",
        icon: "shield-check",
      },
      {
        key: "account_data_changes",
        title: "Perubahan Data Akun",
        description:
          "Pemberitahuan saat data profil atau informasi akun kamu diubah.",
        icon: "user-circle",
      },
      {
        key: "bank_account_changes",
        title: "Perubahan Rekening Bank",
        description:
          "Pemberitahuan saat rekening bank untuk pencairan dana diubah.",
        icon: "lock",
      },
    ],
  },
];

const ALL_PREFERENCE_KEYS = NOTIFICATION_SECTIONS.flatMap((section) =>
  section.items.map((item) => item.key),
);

function readLocalFallback(): NotificationPreferences {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_NOTIFICATION_PREFERENCES };

    const parsed = JSON.parse(raw) as Partial<
      Record<PreferenceKey, unknown>
    >;
    const merged = { ...DEFAULT_NOTIFICATION_PREFERENCES };
    for (const key of ALL_PREFERENCE_KEYS) {
      if (typeof parsed[key] === "boolean") {
        merged[key] = parsed[key];
      }
    }
    return merged;
  } catch {
    return { ...DEFAULT_NOTIFICATION_PREFERENCES };
  }
}

function persistLocal(preferences: NotificationPreferences): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
  } catch {
    // Penyimpanan lokal opsional; state tetap diperbarui di memori.
  }
}

export default function NotificationSettingsPage() {
  const [preferences, setPreferences] = useState<NotificationPreferences>(
    () => readLocalFallback(),
  );
  const [savedFeedback, setSavedFeedback] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [pendingKey, setPendingKey] = useState<PendingKey | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);

  // Muat preferensi server saat mount; fallback lokal bila tanpa token/offline.
  useEffect(() => {
    let cancelled = false;

    getNotificationPreferences()
      .then((remote) => {
        if (cancelled) return;
        setPreferences(remote);
        persistLocal(remote);
      })
      .catch(() => {
        // Pertahankan preferensi lokal saat 401/offline.
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(
    () => () => {
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
    },
    [],
  );

  const showSavedFeedback = () => {
    setSavedFeedback(true);
    if (feedbackTimerRef.current !== null) {
      window.clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = window.setTimeout(() => {
      setSavedFeedback(false);
    }, 2500);
  };

  const handleToggle = async (key: PreferenceKey) => {
    if (pendingKey) return;

    const nextValue = !preferences[key];
    const patch: Partial<NotificationPreferences> = { [key]: nextValue };

    const previous = preferences;
    const optimistic: NotificationPreferences = { ...preferences, ...patch };

    // Optimistic update — UI langsung berubah.
    setPreferences(optimistic);
    setErrorMessage("");
    setPendingKey(key);
    persistLocal(optimistic);

    try {
      const updated = await updateNotificationPreferences(patch);
      setPreferences(updated);
      persistLocal(updated);
      showSavedFeedback();
    } catch (error) {
      // Rollback ke nilai sebelumnya bila server menolak.
      setPreferences(previous);
      persistLocal(previous);
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Preferensi gagal disimpan. Coba lagi.",
      );
    } finally {
      setPendingKey(null);
    }
  };

  const handleReset = async () => {
    if (pendingKey) return;

    const previous = preferences;
    const defaults = { ...DEFAULT_NOTIFICATION_PREFERENCES };
    const patch = Object.fromEntries(
      ALL_PREFERENCE_KEYS.map((key) => [key, defaults[key]]),
    ) as Partial<NotificationPreferences>;

    setPreferences(defaults);
    setErrorMessage("");
    setPendingKey("reset");
    persistLocal(defaults);

    try {
      const updated = await updateNotificationPreferences(patch);
      setPreferences(updated);
      persistLocal(updated);
      showSavedFeedback();
    } catch (error) {
      setPreferences(previous);
      persistLocal(previous);
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Preferensi gagal dipulihkan. Coba lagi.",
      );
    } finally {
      setPendingKey(null);
    }
  };

  const isDefault = ALL_PREFERENCE_KEYS.every(
    (key) => preferences[key] === DEFAULT_NOTIFICATION_PREFERENCES[key],
  );

  return (
    <AccountShell activeTab="notifications">
      <div>
        <h2 className="text-[18px] font-semibold text-black">
          Pengaturan Notifikasi
        </h2>
        <p className="mt-1 text-[14px] text-black/80">
          Atur jenis pembaruan yang ingin kamu terima terkait donasi dan
          penggalangan dana.
        </p>

        {NOTIFICATION_SECTIONS.map((section) => (
          <section key={section.id} className="mt-6">
            <h3 className="px-1 text-[12px] font-semibold tracking-[0.08em] text-black/55 uppercase">
              {section.title}
            </h3>

            <div className="mt-3 flex flex-col gap-3.5">
              {section.items.map((item) => {
                const enabled = preferences[item.key];
                const isPending = pendingKey === item.key;
                const labelId = `notif-label-${item.key}`;
                const descId = `notif-desc-${item.key}`;

                return (
                  <div
                    key={item.key}
                    className={[
                      "group flex items-start justify-between gap-4 rounded-[14px] border p-5 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-brand-500/60 hover:shadow-[0_14px_28px_-18px_rgba(6,134,93,0.32)] sm:items-center sm:p-6 motion-reduce:transition-none motion-reduce:hover:translate-y-0",
                      enabled
                        ? "border-brand-500/45 bg-[#edf9f6]/40"
                        : "border-black/35 bg-white",
                    ].join(" ")}
                  >
                    <div className="flex items-start gap-3.5">
                      <span
                        className={[
                          "mt-0.5 grid size-9 shrink-0 place-items-center rounded-full transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100",
                          enabled
                            ? "bg-[#edf9f6] text-brand-500"
                            : "bg-black/5 text-black/45",
                        ].join(" ")}
                      >
                        <Icon name={item.icon} size={17} />
                      </span>

                      <div>
                        <p
                          id={labelId}
                          className="text-[14px] font-semibold text-black sm:text-[15px]"
                        >
                          {item.title}
                        </p>
                        <p
                          id={descId}
                          className="mt-1 text-[12.5px] leading-relaxed text-black/70 sm:text-[13px]"
                        >
                          {item.description}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={enabled}
                      aria-labelledby={labelId}
                      aria-describedby={descId}
                      aria-busy={isPending}
                      disabled={isPending}
                      onClick={() => void handleToggle(item.key)}
                      className={[
                        "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-[background-color,transform] duration-300 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 motion-reduce:transition-none motion-reduce:active:scale-100",
                        isPending ? "cursor-wait opacity-70" : "",
                        enabled ? "bg-brand-500" : "bg-black/20",
                      ].join(" ")}
                    >
                      <span
                        className={[
                          "inline-block size-4.5 rounded-full bg-white shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none",
                          enabled ? "translate-x-[22px]" : "translate-x-[3px]",
                        ].join(" ")}
                      />
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        ))}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 px-1">
          <p className="inline-flex items-center gap-1.5 text-[12.5px] text-black/65">
            <Icon
              name={errorMessage ? "close" : "check-circle"}
              size={14}
              className={
                errorMessage ? "shrink-0 text-red-500" : "shrink-0 text-brand-500"
              }
            />
            {errorMessage
              ? errorMessage
              : savedFeedback
                ? "Preferensi notifikasi diperbarui dan tersimpan otomatis."
                : "Perubahan preferensi notifikasi disimpan secara otomatis."}
          </p>

          {!isDefault && (
            <button
              type="button"
              disabled={pendingKey !== null}
              onClick={() => void handleReset()}
              className="cursor-pointer rounded-full px-3 py-1 text-[12.5px] font-medium text-brand-500 transition-all duration-200 hover:bg-[#edf9f6] hover:text-brand-600 active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none motion-reduce:active:scale-100"
            >
              Pulihkan Default
            </button>
          )}
        </div>
      </div>
    </AccountShell>
  );
}
