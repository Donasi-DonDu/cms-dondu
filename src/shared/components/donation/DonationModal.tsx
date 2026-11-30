import { Modal } from "@/shared/components/ui/Modal";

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

/**
 * Modal pilihan bentuk donasi ("Donasikan Sekarang").
 * Bangun di atas Modal.tsx supaya portal, Escape, kunci scroll body,
 * backdrop, dan radius panel sama dengan modal lain.
 */
export default function DonationModal({
  open,
  onClose,
  onSelect,
}: DonationModalProps) {
  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      label="Donasikan Sekarang"
      className="ui-modal-in"
    >
      <button
        type="button"
        onClick={onClose}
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
        {/* Ilustrasi: warnanya dipudarkan supaya menyatu dengan panel putih */}
        <div className="flex items-center justify-center">
          <img
            src="/images/donation.png"
            alt="Ilustrasi donasi"
            className="h-auto w-full max-w-[320px] object-contain opacity-90 saturate-[0.4]"
          />
        </div>

        {/* Donation Options */}
        <div className="flex flex-col gap-3">
          {donationOptions.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => onSelect?.(option.id)}
              className="flex min-h-[95px] flex-col items-center justify-center rounded-2xl border border-line bg-white px-4 py-4 transition duration-200 hover:border-brand-500 hover:bg-brand-50"
            >
              <span className="text-lg font-semibold text-ink sm:text-xl">
                {option.title}
              </span>

              <span className="mt-2 text-center text-xs text-muted sm:text-sm">
                {option.description}
              </span>
            </button>
          ))}
        </div>
      </div>
    </Modal>
  );
}
