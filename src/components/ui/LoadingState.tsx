import { Icon } from "@/features/landing/components/shared/Icon";

import "./loading.css";

interface LoadingStateProps {
  /** Judul utama, default "Memuat...". */
  title?: string;
  /** Teks kecil di bawah judul. */
  subtitle?: string;
  /**
   * page  → menutupi seluruh layar (fallback rute / halaman kosong)
   * card  → kartu putih untuk area/section
   * inline→ tanpa kartu, dipakai di dalam kartu yang sudah ada
   */
  variant?: "page" | "card" | "inline";
  /** Kelas tambahan pada elemen terluar. */
  className?: string;
}

const CARD_CLASS =
  "flex w-[290px] flex-col items-center rounded-[16px] border border-[#eef1f0] bg-white px-6 py-5 shadow-[0_12px_32px_rgba(17,40,30,0.08)]";

/**
 * Status loading DonDu: ikon heart-hand yang berdenyut halus + bar progres.
 * Dipakai lintas halaman (fallback rute, halaman auth, section).
 */
export function LoadingState({
  title = "Memuat...",
  subtitle = "Mohon tunggu sebentar.",
  variant = "card",
  className = "",
}: LoadingStateProps) {
  const body = (
    <>
      <div className="loading-pulse text-[#06865d]">
        <Icon name="heart-hand" size={40} />
      </div>

      <p className="mt-4 text-center text-[15px] font-bold leading-[1.25] text-[#17211c]">
        {title}
      </p>

      {subtitle ? (
        <p className="mt-1.5 text-center text-[12px] leading-[1.4] text-[#7b8580]">
          {subtitle}
        </p>
      ) : null}

      <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[#e9eeeb]">
        <div className="loading-progress h-full w-[30%] rounded-full bg-[#06865d]" />
      </div>
    </>
  );

  if (variant === "page") {
    return (
      <div
        role="status"
        aria-live="polite"
        className="fixed inset-0 z-40 flex items-center justify-center bg-[#f6f8f7]"
      >
        <div className={CARD_CLASS}>{body}</div>
      </div>
    );
  }

  if (variant === "inline") {
    return (
      <div
        role="status"
        aria-live="polite"
        className={`flex w-full flex-col items-center ${className}`}
      >
        {body}
      </div>
    );
  }

  return (
    <div role="status" aria-live="polite" className={`${CARD_CLASS} ${className}`}>
      {body}
    </div>
  );
}

export default LoadingState;
