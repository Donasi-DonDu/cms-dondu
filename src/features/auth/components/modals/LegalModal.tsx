import { useState } from "react";

import { Modal } from "@/shared/components/ui/Modal";
import type { LegalSection } from "@/features/auth/data/terms";

interface LegalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAccept: () => void;
  title: string;
  intro?: string;
  sections: LegalSection[];
  acceptLabel: string;
}

/**
 * Modal dokumen legal (Syarat & Ketentuan / Kebijakan Privasi).
 * Struktur mengikuti desain Dondu 1: judul + tombol tutup bulat,
 * isi berpasal, checkbox persetujuan, lalu tombol "Setuju & Kembali".
 */
export function LegalModal({
  isOpen,
  onClose,
  onAccept,
  title,
  intro,
  sections,
  acceptLabel,
}: LegalModalProps) {
  const [accepted, setAccepted] = useState(false);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      label={title}
      className="auth-modal"
      scrollBody
    >
      <div className="flex shrink-0 items-start justify-between gap-6 px-[clamp(18px,2.9vw,56px)] pt-[clamp(20px,2.4vw,44px)]">
        <h2 className="text-[clamp(19px,1.35vw,26px)] font-semibold leading-[1.3] text-[#06865d]">
          {title}
        </h2>

        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup"
          className="mt-[2px] flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full border border-[#c4c4c4] text-[#3d3d3d] transition hover:bg-[#f5f5f5]"
        >
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          >
            <path d="M5 5l14 14M19 5L5 19" />
          </svg>
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-[clamp(18px,2.9vw,56px)] pb-2 pt-[clamp(12px,1.35vw,24px)]">
        {intro ? (
          <p className="text-[clamp(12.5px,0.73vw,14px)] font-semibold leading-[1.75] text-[#171717]">
            {intro}
          </p>
        ) : null}

        <div className="mt-[8px] space-y-[clamp(9px,0.8vw,16px)]">
          {sections.map((section) => (
            <div key={section.title}>
              <p className="text-[clamp(12.5px,0.73vw,14px)] font-semibold leading-[1.75] text-[#171717]">
                {section.title}
              </p>

              <p className="text-[clamp(12.5px,0.73vw,14px)] leading-[1.75] text-[#3d3d3d]">
                {section.body}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="shrink-0 border-t border-[#ededed] px-[clamp(18px,2.9vw,56px)] pb-[clamp(16px,2.2vw,40px)] pt-[clamp(10px,1vw,18px)]">
      <label className="flex cursor-pointer items-center gap-[8px]">
        <input
          type="checkbox"
          checked={accepted}
          onChange={(event) => setAccepted(event.target.checked)}
          className="h-[13px] w-[13px] shrink-0 accent-[#06865d]"
        />

        <span className="text-[clamp(11px,0.63vw,12px)] leading-[1.5] text-[#8a8a8a]">
          {acceptLabel}
        </span>
      </label>

      <button
        type="button"
        onClick={() => {
          setAccepted(true);
          onAccept();
        }}
        className="mt-[clamp(8px,0.85vw,14px)] h-[clamp(38px,2.3vw,44px)] w-full rounded-[8px] bg-[#06865d] text-[clamp(12.5px,0.7vw,13px)] font-semibold text-white transition hover:bg-[#05724f]"
      >
        Setuju &amp; Kembali
      </button>
      </div>
    </Modal>
  );
}

export default LegalModal;
