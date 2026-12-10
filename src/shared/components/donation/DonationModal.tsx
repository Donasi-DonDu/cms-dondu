import { useEffect, useRef, useState } from "react";

import { Modal } from "@/shared/components/ui/Modal";

import "./donation-illustration.css";

interface DonationModalProps {
  open: boolean;
  onClose: () => void;
  onSelect?: (type: "uang" | "barang") => void;
}

const donationOptions = [
  {
    id: "uang" as const,
    title: "Donasi Uang",
    description: "Bantuan dana melalui pembayaran digital",
  },
  {
    id: "barang" as const,
    title: "Donasi Barang",
    description: "Kirim barang sesuai kebutuhan campaign",
  },
];

/** Durasi tampilan state hijau sebelum alur donasi dilanjutkan. */
const SELECT_FEEDBACK_MS = 450;

/**
 * Modal pilihan bentuk donasi ("Donasikan Sekarang").
 * Bangun di atas Modal.tsx supaya portal, Escape, kunci scroll body,
 * backdrop, dan radius panel sama dengan modal lain.
 *
 * Opsi yang diklik menyala hijau sejenak sebagai umpan balik visual
 * sebelum modal tujuan (Donasi Uang / Donasi Barang) dibuka.
 */
export default function DonationModal({
  open,
  onClose,
  onSelect,
}: DonationModalProps) {
  const [selected, setSelected] = useState<"uang" | "barang" | null>(null);
  const timerRef = useRef<number>(0);

  // Batalkan timer yang masih tertunda saat komponen dilepas.
  useEffect(() => {
    return () => window.clearTimeout(timerRef.current);
  }, []);

  // Tutup modal: batalkan umpan balik hijau yang masih berjalan.
  const handleClose = () => {
    window.clearTimeout(timerRef.current);
    setSelected(null);
    onClose();
  };

  const handleSelect = (type: "uang" | "barang") => {
    window.clearTimeout(timerRef.current);
    setSelected(type);
    timerRef.current = window.setTimeout(() => {
      setSelected(null);
      onSelect?.(type);
    }, SELECT_FEEDBACK_MS);
  };

  return (
    <Modal
      isOpen={open}
      onClose={handleClose}
      label="Donasikan Sekarang"
      className="ui-modal-in"
    >
      <button
        type="button"
        onClick={handleClose}
        aria-label="Tutup"
        className="ui-modal-close absolute right-4 top-4 z-10"
      >
        <svg
          viewBox="0 0 24 24"
          width="15"
          height="15"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M5 5l14 14M19 5L5 19" />
        </svg>
      </button>

      {/* Header */}
      <div className="pr-12">
        <h2 className="text-2xl font-semibold tracking-tight text-brand-500 sm:text-3xl lg:text-[32px]">
          Donasikan Sekarang
        </h2>

        <p className="mt-3 text-sm leading-relaxed text-muted sm:text-[15px]">
          Pilih bentuk bantuan yang ingin kamu berikan untuk campaign ini.
        </p>
      </div>

      {/* Content */}
      <div className="mt-6 grid grid-cols-1 items-center gap-5 sm:mt-8 lg:grid-cols-2 lg:gap-8">
        {/* Ilustrasi: tepinya dimask gradasi supaya menyatu dengan panel putih */}
        <div className="hidden items-center justify-center lg:flex">
          <img
            src="/images/donation.png"
            alt="Ilustrasi donasi"
            className="donation-illustration h-auto w-full max-w-[320px] object-contain"
          />
        </div>

        {/* Donation Options */}
        <div className="flex flex-col gap-3">
          {donationOptions.map((option) => {
            const isSelected = selected === option.id;

            return (
              <button
                key={option.id}
                type="button"
                onClick={() => handleSelect(option.id)}
                className={[
                  "flex min-h-[95px] flex-col items-center justify-center rounded-2xl border px-4 py-4 transition duration-200",
                  isSelected
                    ? "border-[#07875e] bg-[#07875e] shadow-[0_10px_24px_-14px_rgba(7,135,94,0.9)]"
                    : "border-line bg-white hover:border-brand-500 hover:bg-brand-50",
                ].join(" ")}
              >
                <span
                  className={[
                    "text-lg font-semibold sm:text-xl",
                    isSelected ? "text-white" : "text-ink",
                  ].join(" ")}
                >
                  {option.title}
                </span>

                <span
                  className={[
                    "mt-2 text-center text-xs sm:text-sm",
                    isSelected ? "text-white/85" : "text-muted",
                  ].join(" ")}
                >
                  {option.description}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </Modal>
  );
}
