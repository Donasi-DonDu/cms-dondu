
interface DonationModalProps {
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

export default function DonationModal({
  onClose,
  onSelect,
}: DonationModalProps) {
  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[880px] overflow-hidden rounded-[22px] bg-white px-6 py-6 shadow-2xl sm:px-8 sm:py-8 lg:px-10 lg:py-9"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup modal"
          className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-gray-400 text-gray-700 transition hover:bg-gray-100 sm:right-7 sm:top-7"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4"
          >
            <path d="m18 6-12 12M6 6l12 12" />
          </svg>
        </button>

        {/* Header */}
        <div className="pr-12">
          <h2 className="text-2xl font-semibold tracking-tight text-emerald-700 sm:text-3xl lg:text-[32px]">
            Donasikan Sekarang
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-gray-700 sm:text-[15px]">
            Pilih bentuk bantuan yang ingin kamu berikan untuk campaign ini.
          </p>
        </div>

        {/* Content */}
        <div className="mt-6 grid grid-cols-1 items-center gap-5 sm:mt-8 lg:grid-cols-2 lg:gap-8">
          {/* Illustration */}
          <div className="flex items-center justify-center">
            <img
              src="/images/donation.png"
              alt="Ilustrasi donasi"
              className="h-auto w-full max-w-[320px] object-contain"
            />
          </div>

          {/* Donation Options */}
          <div className="flex flex-col gap-3">
            {donationOptions.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => onSelect?.(option.id)}
                className="flex min-h-[95px] flex-col items-center justify-center rounded-2xl border border-gray-300 bg-white px-4 py-4 transition duration-200 hover:border-emerald-500 hover:bg-emerald-50/30"
              >
                <span className="text-lg font-semibold text-black sm:text-xl">
                  {option.title}
                </span>

                <span className="mt-2 text-center text-xs text-gray-500 sm:text-sm">
                  {option.description}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
