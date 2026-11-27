import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  label: string;
  className?: string;
  /**
   * Saat true, panel tidak ikut scroll: anak-anaknya yang mengatur
   * (header tetap, body scroll, footer tetap) supaya tombol utama
   * selalu kelihatan di layar pendek.
   */
  scrollBody?: boolean;
  children: ReactNode;
}

export function Modal({
  isOpen,
  onClose,
  label,
  className = "",
  scrollBody = false,
  children,
}: ModalProps) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      onMouseDown={(event) => {
        // Backdrop menutupi seluruh area luar, jadi tesnya: klik harus di luar panel.
        const panel = event.currentTarget.querySelector('[role="dialog"]');
        if (!panel || !panel.contains(event.target as Node)) onClose();
      }}
    >
      <div className="absolute inset-0 bg-black/55" aria-hidden="true" />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className={[
          "relative max-h-[90vh] w-full max-w-[min(92vw,clamp(360px,41.8vw,802px))] rounded-[20px] bg-white shadow-2xl",
          scrollBody
            ? "flex flex-col overflow-hidden"
            : "overflow-y-auto px-[clamp(18px,2.9vw,56px)] py-[clamp(20px,2.7vw,52px)]",
          className,
        ].join(" ")}
      >
        {children}
      </div>
    </div>,
    document.body,
  );
}
