import { useState } from "react";

import { AccountShell } from "@/features/account/components/AccountShell";
import { Icon } from "@/shared/components/ui/Icon";
import type { IconName } from "@/shared/types";

const STORAGE_KEY = "dondu-notification-settings";

interface NotificationPreferences {
  donationStatus: boolean;
  savedCampaignUpdates: boolean;
  distributionReports: boolean;
}

const DEFAULT_PREFERENCES: NotificationPreferences = {
  donationStatus: true,
  savedCampaignUpdates: true,
  distributionReports: true,
};

const NOTIFICATION_ITEMS: {
  key: keyof NotificationPreferences;
  title: string;
  description: string;
  icon: IconName;
}[] = [
  {
    key: "donationStatus",
    title: "Notifikasi Status Donasi",
    description:
      "Pemberitahuan konfirmasi pembayaran, status verifikasi transaksi, dan tanda terima donasi.",
    icon: "check-circle",
  },
  {
    key: "savedCampaignUpdates",
    title: "Perkembangan Campaign Tersimpan",
    description:
      "Pembaruan progres dana terkumpul dan pengingat batas waktu untuk campaign yang kamu tandai.",
    icon: "bookmark",
  },
  {
    key: "distributionReports",
    title: "Laporan Penyaluran Dana",
    description:
      "Informasi dokumentasi penyaluran bantuan dan laporan transparansi dari penggalang dana.",
    icon: "file-text",
  },
];

function readPreferences(): NotificationPreferences {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PREFERENCES;

    const parsed = JSON.parse(raw) as Partial<NotificationPreferences>;
    return {
      donationStatus:
        typeof parsed.donationStatus === "boolean"
          ? parsed.donationStatus
          : DEFAULT_PREFERENCES.donationStatus,
      savedCampaignUpdates:
        typeof parsed.savedCampaignUpdates === "boolean"
          ? parsed.savedCampaignUpdates
          : DEFAULT_PREFERENCES.savedCampaignUpdates,
      distributionReports:
        typeof parsed.distributionReports === "boolean"
          ? parsed.distributionReports
          : DEFAULT_PREFERENCES.distributionReports,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export default function NotificationSettingsPage() {
  const [preferences, setPreferences] =
    useState<NotificationPreferences>(readPreferences);
  const [savedFeedback, setSavedFeedback] = useState(false);

  const persistPreferences = (next: NotificationPreferences) => {
    setPreferences(next);
    setSavedFeedback(true);

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Penyimpanan lokal opsional; state tetap diperbarui di memori.
    }
  };

  const handleToggle = (key: keyof NotificationPreferences) => {
    persistPreferences({
      ...preferences,
      [key]: !preferences[key],
    });
  };

  const handleReset = () => {
    persistPreferences(DEFAULT_PREFERENCES);
  };

  const isDefault =
    preferences.donationStatus === DEFAULT_PREFERENCES.donationStatus &&
    preferences.savedCampaignUpdates ===
      DEFAULT_PREFERENCES.savedCampaignUpdates &&
    preferences.distributionReports === DEFAULT_PREFERENCES.distributionReports;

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

        <div className="mt-6 flex flex-col gap-3.5">
          {NOTIFICATION_ITEMS.map((item) => {
            const enabled = preferences[item.key];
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
                  onClick={() => handleToggle(item.key)}
                  className={[
                    "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-[background-color,transform] duration-300 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 motion-reduce:transition-none motion-reduce:active:scale-100",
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

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 px-1">
          <p className="inline-flex items-center gap-1.5 text-[12.5px] text-black/65">
            <Icon
              name="check-circle"
              size={14}
              className="shrink-0 text-brand-500"
            />
            {savedFeedback
              ? "Preferensi notifikasi diperbarui dan tersimpan otomatis."
              : "Perubahan preferensi notifikasi disimpan secara otomatis."}
          </p>

          {!isDefault && (
            <button
              type="button"
              onClick={handleReset}
              className="cursor-pointer rounded-full px-3 py-1 text-[12.5px] font-medium text-brand-500 transition-all duration-200 hover:bg-[#edf9f6] hover:text-brand-600 active:scale-[0.96] motion-reduce:transition-none motion-reduce:active:scale-100"
            >
              Pulihkan Default
            </button>
          )}
        </div>
      </div>
    </AccountShell>
  );
}
