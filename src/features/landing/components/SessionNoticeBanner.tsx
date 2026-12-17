import { useState } from "react";
import { useLocation } from "react-router-dom";

import { Icon } from "@/shared/components/ui/Icon";
import { clearSessionNotice, peekSessionNotice } from "@/shared/lib/api-client";

/**
 * Pemberitahuan sekali-tampil tepat di bawah navbar beranda, dibaca dari
 * `location.state.notice`: sesi berakhir, halaman ditolak, atau logout.
 *
 * Dipasang hanya di beranda karena semua pengalihan itu kini mendarat di
 * sana. Tidak menutupi konten, mengumumkan diri lewat `aria-live`, dan
 * bisa ditutup pengguna.
 */
export function SessionNoticeBanner() {
  const { state, key: locationKey } = useLocation();
  const rawNotice = (state as { notice?: unknown } | null)?.notice;
  const stateNotice = typeof rawNotice === "string" ? rawNotice : null;

  // Alasan sesi berakhir diprioritaskan: guard halaman terproteksi menavigasi
  // ke beranda pada render yang sama dan bisa menimpa `state`, sedangkan
  // nilai ini berasal dari sumber kejadiannya sehingga tidak ikut tergeser.
  const notice = peekSessionNotice() ?? stateNotice;

  // Penutupan diikat ke entri riwayat ini saja: navigasi baru (key baru)
  // membuat notice tampil kembali, jadi tidak perlu effect reset.
  const [dismissedKey, setDismissedKey] = useState<string | null>(null);

  if (!notice || dismissedKey === locationKey) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="border-b border-brand-200 bg-brand-50"
    >
      <div className="container-x flex items-start gap-3 py-3">
        <p className="min-w-0 flex-1 text-[13px] leading-6 text-brand-800">
          {notice}
        </p>

        <button
          type="button"
          onClick={() => {
            setDismissedKey(locationKey);
            clearSessionNotice();
          }}
          aria-label="Tutup pemberitahuan"
          className="-mr-1 grid size-8 shrink-0 place-items-center rounded-lg text-brand-700 transition-colors hover:bg-brand-100"
        >
          <Icon name="close" size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export default SessionNoticeBanner;
