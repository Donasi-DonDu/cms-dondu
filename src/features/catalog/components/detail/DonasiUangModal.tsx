import { useEffect, useMemo, useState } from "react";

interface DonasiUangModalProps {
  open: boolean;
  onClose: () => void;
  onViewHistory?: () => void;
  campaignTitle?: string;
}

interface ProviderOption {
  id: string;
  label: string;
  sublabel: string;
  logoSrc: string;
  actionText: string;
}

const NOMINAL_OPTIONS = [
  10000,
  15000,
  20000,
  25000,
  30000,
  40000,
  50000,
  100000,
];

const PAYMENT_METHODS = [
  {
    id: "virtual-account",
    name: "Transfer Virtual Account",
    logos: [
      { alt: "BRIVA", src: "/images/payments/briva.svg" },
      { alt: "Livin", src: "/images/payments/livin.svg" },
      { alt: "BCA", src: "/images/payments/bca.svg" },
    ],
  },
  {
    id: "credit-card",
    name: "Kartu Kredit",
    logos: [
      { alt: "VISA", src: "/images/payments/visa.svg" },
      { alt: "JCB", src: "/images/payments/jcb.svg" },
      { alt: "American Express", src: "/images/payments/ae.svg" },
    ],
  },
  {
    id: "ewallet",
    name: "E - Wallet",
    logos: [
      { alt: "GoPay", src: "/images/payments/gopay.svg" },
      { alt: "OVO", src: "/images/payments/ovo.svg" },
      { alt: "DANA", src: "/images/payments/dana.svg" },
    ],
  },
  {
    id: "qris",
    name: "Qris",
    logos: [{ alt: "QRIS", src: "/images/payments/qris.svg" }],
  },
] as const;

type PaymentMethodId = (typeof PAYMENT_METHODS)[number]["id"];

const PAYMENT_PROVIDERS: Record<
  Exclude<PaymentMethodId, "qris" | "credit-card">,
  ProviderOption[]
> = {
  "virtual-account": [
    {
      id: "BRI (BRIVA)",
      label: "BRIVA",
      sublabel: "BRI Virtual Account",
      logoSrc: "/images/payments/briva.svg",
      actionText: "Pilih",
    },
    {
      id: "Livin Mandiri",
      label: "Livin' by Mandiri",
      sublabel: "Bank Mandiri Virtual Account",
      logoSrc: "/images/payments/livin.svg",
      actionText: "Pilih",
    },
    {
      id: "BCA VA",
      label: "BCA Virtual Account",
      sublabel: "Bank Central Asia",
      logoSrc: "/images/payments/bca.svg",
      actionText: "Pilih",
    },
  ],
  ewallet: [
    {
      id: "GoPay",
      label: "GoPay",
      sublabel: "Dompet Digital GoPay",
      logoSrc: "/images/payments/gopay.svg",
      actionText: "Sambungkan",
    },
    {
      id: "OVO",
      label: "OVO",
      sublabel: "Dompet Digital OVO",
      logoSrc: "/images/payments/ovo.svg",
      actionText: "Sambungkan",
    },
    {
      id: "DANA",
      label: "DANA",
      sublabel: "Dompet Digital DANA",
      logoSrc: "/images/payments/dana.svg",
      actionText: "Sambungkan",
    },
  ],
};

function formatRupiah(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function MethodIcon({ type }: { type: PaymentMethodId }) {
  if (type === "virtual-account") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        className="size-5 text-gray-700"
      >
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="M3 10h18" />
        <path d="M7 15h4" />
      </svg>
    );
  }

  if (type === "credit-card") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        className="size-5 text-gray-700"
      >
        <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
        <path d="M2.5 9.5h19" />
        <path d="M6.5 14.5h3.5" />
      </svg>
    );
  }

  if (type === "ewallet") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        className="size-5 text-gray-700"
      >
        <path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
        <rect x="13" y="10" width="8" height="5" rx="1.5" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      className="size-5 text-gray-700"
    >
      <path d="M4 7V5a1 1 0 0 1 1-1h2" />
      <path d="M17 4h2a1 1 0 0 1 1 1v2" />
      <path d="M20 17v2a1 1 0 0 1-1 1h-2" />
      <path d="M7 20H5a1 1 0 0 1-1-1v-2" />
      <path d="M8 12h8" />
      <path d="M12 8v8" />
    </svg>
  );
}

function QrisCodeBox() {
  return (
    <div className="flex flex-col items-center rounded-xl bg-[#eaf8f3] px-4 py-5">
      <div className="grid size-44 place-items-center rounded-xl border border-gray-200 bg-white p-3.5 shadow-2xs">
        <svg
          viewBox="0 0 100 100"
          className="size-full text-gray-900"
          fill="currentColor"
        >
          <path d="M0 0h34v34H0zM7 7v20h20V7zM13 13h8v8h-8zM66 0h34v34H66zM73 7v20h20V7zM79 13h8v8h-8zM0 66h34v34H0zM7 73v20h20V73zM13 79h8v8h-8zM42 0h8v8h-8zM54 8h8v8h-8zM42 20h8v8h-8zM52 30h10v7H52zM42 42h8v8h-8zM56 42h8v8h-8zM72 44h8v8h-8zM88 44h12v8H88zM42 56h8v8h-8zM56 56h8v8h-8zM70 56h8v8h-8zM86 56h8v8h-8zM42 70h8v8h-8zM56 70h8v8h-8zM68 70h8v8h-8zM82 70h8v8h-8zM92 70h8v8h-8zM42 84h8v8h-8zM58 84h8v8h-8zM72 84h8v8h-8zM86 84h8v8h-8zM42 94h8v6h-8zM58 94h8v6h-8zM80 94h8v6h-8z" />
        </svg>
      </div>
      <p className="mt-3 text-center text-[11px] font-medium text-[#07875e]">
        Silakan selesaikan pembayaran pada kanal yang dipilih.
      </p>
    </div>
  );
}

export function DonasiUangModal({
  open,
  onClose,
  onViewHistory,
  campaignTitle = "Kampanye Donasi",
}: DonasiUangModalProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [nominal, setNominal] = useState(0);
  const [payment, setPayment] = useState<PaymentMethodId>("virtual-account");
  const [provider, setProvider] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isMethodExpanded, setIsMethodExpanded] = useState(false);

  // Credit Card fields
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [cardHolder, setCardHolder] = useState("");

  const resetAll = () => {
    setStep(1);
    setNominal(0);
    setPayment("virtual-account");
    setProvider("");
    setSearchQuery("");
    setIsMethodExpanded(false);
    setCardNumber("");
    setCardExpiry("");
    setCardCvv("");
    setCardHolder("");
  };

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        resetAll();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const selectedPayment = PAYMENT_METHODS.find((item) => item.id === payment);

  const selectedProviderObj = useMemo(() => {
    if (payment === "qris") {
      return {
        id: "QRIS",
        label: "QRIS",
        sublabel: "Scan QR Code Pembayaran",
        logoSrc: "/images/payments/qris.svg",
        actionText: "Pilih",
      };
    }
    if (payment === "credit-card") {
      const cleanNum = cardNumber.replace(/\s+/g, "");
      const brandInfo = cleanNum.startsWith("5")
        ? { id: "Mastercard", label: "Mastercard", src: "/images/payments/jcb.svg" }
        : cleanNum.startsWith("3")
          ? { id: "American Express", label: "American Express", src: "/images/payments/ae.svg" }
          : { id: "VISA", label: "VISA", src: "/images/payments/visa.svg" };
      return {
        id: brandInfo.id,
        label: brandInfo.label,
        sublabel: cardHolder || "Pemegang Kartu",
        logoSrc: brandInfo.src,
        actionText: "Pilih",
      };
    }
    const list = PAYMENT_PROVIDERS[payment] ?? [];
    return list.find((p) => p.id === provider) ?? null;
  }, [payment, provider, cardNumber, cardHolder]);

  const filteredProviders = useMemo(() => {
    if (payment === "qris" || payment === "credit-card") return [];
    const list = PAYMENT_PROVIDERS[payment] ?? [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.sublabel.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q),
    );
  }, [payment, searchQuery]);

  if (!open) return null;

  const handleClose = () => {
    resetAll();
    onClose();
  };

  const handleSelectMethodRow = (methodId: PaymentMethodId) => {
    if (methodId === "qris") {
      setPayment("qris");
      setProvider("QRIS");
      setSearchQuery("");
      setIsMethodExpanded(false);
      return;
    }

    if (payment === methodId) {
      setIsMethodExpanded((prev) => !prev);
      return;
    }

    setPayment(methodId);
    setProvider("");
    setSearchQuery("");
    setIsMethodExpanded(true);
  };

  const handleSelectProvider = (providerId: string) => {
    setProvider(providerId);
    setIsMethodExpanded(false);
  };

  const handleContinuePayment = () => {
    if (nominal <= 0) {
      setNominal(10000);
    }
    if (!provider && payment !== "qris" && payment !== "credit-card") {
      setProvider(PAYMENT_PROVIDERS[payment][0]?.id ?? "");
    }
    setStep(2);
  };

  const isCreditCardValid =
    cardNumber.replace(/\D/g, "").length >= 12 &&
    cardExpiry.trim().length >= 4 &&
    cardCvv.trim().length >= 3 &&
    cardHolder.trim().length >= 2;

  const summaryBankLabel =
    payment === "qris"
      ? "QRIS"
      : selectedProviderObj?.id || selectedPayment?.name || "BRI (BRIVA)";

  const virtualAccountCode = "8808 1260 4591";

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3 backdrop-blur-[1px] sm:p-5"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label="Modal Donasi Uang"
    >
      {/* Modal Container */}
      <div
        className="relative flex h-[92vh] max-h-[860px] w-full max-w-[1000px] flex-col overflow-hidden rounded-[24px] bg-white shadow-2xl sm:rounded-[28px]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={handleClose}
          aria-label="Tutup modal"
          className="absolute right-5 top-5 z-30 grid size-8 place-items-center rounded-full text-gray-700 transition hover:bg-gray-100 hover:text-gray-900 sm:right-6 sm:top-6"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            className="size-6"
          >
            <circle cx="12" cy="12" r="9.5" />
            <path d="M9 9l6 6M15 9l-6 6" strokeLinecap="round" />
          </svg>
        </button>

        {/* Stepper */}
        <div className="shrink-0 px-8 pb-3 pt-9 sm:px-14 sm:pt-11 lg:px-[14%]">
          <div className="flex items-center justify-center">
            {[1, 2, 3].map((item, index) => {
              const stepNum = item as 1 | 2 | 3;
              const isCurrent = step === stepNum;
              const isPassed = step > stepNum;

              return (
                <div
                  key={item}
                  className="flex flex-1 items-center last:flex-none"
                >
                  <div
                    className={[
                      "grid size-11 shrink-0 place-items-center rounded-full border text-base font-medium transition sm:size-12 sm:text-lg",
                      isCurrent
                        ? "border-[#07875e] bg-[#07875e] text-white ring-2 ring-[#07875e] ring-offset-2"
                        : isPassed
                          ? "border-[#07875e] bg-[#07875e] text-white"
                          : "border-gray-300 bg-white text-gray-500",
                    ].join(" ")}
                  >
                    {item}
                  </div>

                  {index < 2 && (
                    <div className="mx-3 flex-1 sm:mx-4">
                      <div
                        className={[
                          "h-0 w-full border-t-2 border-dashed",
                          step > stepNum
                            ? "border-[#07875e]"
                            : "border-gray-300",
                        ].join(" ")}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Main Content */}
        {step === 3 ? (
          /* STEP 3: DONASI BERHASIL (tanpa gambar) */
          <div className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto px-6 pb-8 pt-4 text-center sm:px-12">
            <div className="w-full max-w-[440px]">
              <h2 className="text-2xl font-bold text-[#07875e] sm:text-[26px]">
                Donasi Berhasil !
              </h2>

              <p className="mt-2 text-xs leading-relaxed text-gray-600 sm:text-[13px]">
                Terima kasih. Donasi kamu telah berhasil diproses dan tercatat
                pada campaign.
              </p>

              <p className="mt-5 text-left text-xs font-medium text-gray-700">
                Ringkasan
              </p>

              <div className="mt-2 rounded-xl border border-dashed border-gray-300 bg-white px-4 py-3.5 text-xs">
                <div className="flex items-center justify-between text-gray-500">
                  <span>Bank</span>
                  <span className="font-semibold text-gray-800">
                    {summaryBankLabel}
                  </span>
                </div>

                <div className="mt-2 flex items-center justify-between text-gray-500">
                  <span>Nominal</span>
                  <span className="font-medium text-gray-800">
                    {formatRupiah(nominal)}
                  </span>
                </div>

                <div className="mt-2 flex items-center justify-between text-gray-500">
                  <span>Pembayaran Berhasil pada</span>
                  <span className="font-semibold text-gray-800">
                    23:59 WIB
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-gray-200 pt-3 text-sm font-bold text-gray-900">
                  <span>Total</span>
                  <span>{formatRupiah(nominal)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (onViewHistory) {
                    onViewHistory();
                  }
                  handleClose();
                }}
                className="mt-5 flex h-11 w-full cursor-pointer items-center justify-center rounded-xl bg-[#07875e] text-xs font-semibold text-white transition hover:bg-[#06734f] sm:text-sm"
              >
                Lihat Riwayat Donasi
              </button>

              <p className="mt-3 text-[10px] leading-relaxed text-gray-400">
                Dengan melakukan pembayaran, kamu menyetujui ketentuan layanan
                dan kebijakan privasi Dondu.
              </p>
            </div>
          </div>
        ) : (
          /* STEP 1 & STEP 2 */
          <div className="grid min-h-0 flex-1 grid-cols-1 gap-6 overflow-hidden px-6 pb-6 pt-4 sm:px-8 lg:grid-cols-[0.95fr_1.05fr] lg:gap-10 lg:px-10">
            {/* LEFT COLUMN */}
            <div className="flex min-h-0 flex-col justify-between overflow-hidden">
              <div className="shrink-0">
                <h2 className="text-2xl font-bold tracking-tight text-[#07875e] sm:text-[26px]">
                  {step === 1 ? "Donasi Uang" : "Kode Pembayaran"}
                </h2>

                <p className="mt-1.5 text-xs leading-relaxed text-gray-600 sm:text-[13px]">
                  {step === 1
                    ? "Tentukan nominal bantuan yang ingin anda berikan."
                    : "Silahkan menggunakan kode yang tertera untuk pembayaran"}
                </p>
              </div>

              <div className="relative mt-4 flex min-h-0 flex-1 items-end justify-center overflow-hidden">
                <img
                  src="/images/donation-illustration.svg"
                  alt="Ilustrasi donasi uang"
                  className="max-h-full w-full object-contain object-bottom"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-white via-white/75 to-transparent"
                />
              </div>

              <p className="mt-2 line-clamp-1 shrink-0 text-xs font-medium text-gray-500">
                {campaignTitle}
              </p>
            </div>

            {/* RIGHT COLUMN */}
            <div className="min-h-0 min-w-0 overflow-y-auto overscroll-contain pr-1">
              {/* STEP 1 */}
              {step === 1 && (
                <div className="pb-2">
                  {/* Nominal Input */}
                  <label
                    htmlFor="donasi-nominal"
                    className="block text-xs font-medium text-gray-800 sm:text-[13px]"
                  >
                    Nominal Donasi
                  </label>

                  <div className="mt-2 flex h-10 items-center rounded-lg border border-gray-300 bg-white px-3 transition focus-within:border-[#07875e]">
                    <span className="mr-1.5 text-xs font-medium text-gray-400">
                      Rp
                    </span>
                    <input
                      id="donasi-nominal"
                      type="number"
                      min="0"
                      step="1000"
                      value={nominal === 0 ? "" : nominal}
                      onChange={(e) => {
                        const raw = e.target.value;
                        if (raw === "") {
                          setNominal(0);
                          return;
                        }
                        setNominal(Math.max(0, Math.floor(Number(raw))));
                      }}
                      placeholder="0"
                      className="w-full border-none bg-transparent text-xs font-medium text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-0 sm:text-sm"
                    />
                  </div>

                  <p className="mt-1.5 text-[11px] text-gray-400">
                    Masukkan nominal tanpa titik atau koma.
                  </p>

                  {/* Preset Nominal Grid */}
                  <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {NOMINAL_OPTIONS.map((amount) => {
                      const active = nominal === amount;
                      return (
                        <button
                          key={amount}
                          type="button"
                          onClick={() => setNominal(amount)}
                          className={[
                            "flex h-9 items-center justify-center rounded-lg border text-xs font-medium transition",
                            active
                              ? "border-[#07875e] bg-[#07875e]/5 text-[#07875e]"
                              : "border-gray-300 bg-white text-gray-700 hover:border-[#07875e] hover:text-[#07875e]",
                          ].join(" ")}
                        >
                          {formatRupiah(amount)}
                        </button>
                      );
                    })}
                  </div>

                  {/* Payment Method Header */}
                  <p className="mt-5 text-xs font-medium text-gray-800 sm:text-[13px]">
                    Pilih Metode Pembayaran
                  </p>

                  <div className="mt-2.5 space-y-2.5 rounded-xl border border-gray-200 bg-white p-3">
                    {PAYMENT_METHODS.map((method) => {
                      const isCurrentMethod = payment === method.id;
                      const isQrisSelected =
                        method.id === "qris" && payment === "qris";
                      const showExpanded =
                        isCurrentMethod &&
                        method.id !== "qris" &&
                        isMethodExpanded;
                      const showCollapsedSelected =
                        isCurrentMethod &&
                        !isMethodExpanded &&
                        method.id !== "qris" &&
                        (method.id === "credit-card"
                          ? isCreditCardValid
                          : Boolean(provider));

                      return (
                        <div
                          key={method.id}
                          className={[
                            "overflow-hidden rounded-xl border bg-white transition",
                            isQrisSelected
                              ? "border-[#07875e]"
                              : isCurrentMethod
                                ? "border-gray-300"
                                : "border-gray-200 hover:border-gray-300",
                          ].join(" ")}
                        >
                          {/* Category Header Button */}
                          <button
                            type="button"
                            onClick={() => handleSelectMethodRow(method.id)}
                            className="flex w-full items-center justify-between gap-3 px-3.5 py-3 text-left transition hover:bg-gray-50/70"
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-gray-50">
                                <MethodIcon type={method.id} />
                              </span>

                              <div className="min-w-0">
                                <span className="block text-xs font-semibold text-gray-800 sm:text-[13px]">
                                  {method.name}
                                </span>

                                {!showCollapsedSelected && (
                                  <span className="mt-1 flex flex-wrap items-center gap-2">
                                    {method.logos.map((logo) => (
                                      <img
                                        key={logo.alt}
                                        src={logo.src}
                                        alt={logo.alt}
                                        className={[
                                          "w-auto object-contain",
                                          logo.alt === "QRIS"
                                            ? "h-3"
                                            : "h-2.5",
                                        ].join(" ")}
                                      />
                                    ))}
                                  </span>
                                )}
                              </div>
                            </div>

                            {method.id !== "qris" &&
                              (showExpanded ? (
                                <svg
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  className="size-4 shrink-0 text-gray-600"
                                >
                                  <path
                                    d="m15 18-6-6 6-6"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />
                                </svg>
                              ) : (
                                <svg
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  className="size-4 shrink-0 text-gray-500"
                                >
                                  <path
                                    d="m9 18 6-6-6-6"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />
                                </svg>
                              ))}
                          </button>

                          {/* COLLAPSED SELECTED STATE */}
                          {showCollapsedSelected && selectedProviderObj && (
                            <div className="px-3.5 pb-3 pt-0.5">
                              <div className="flex items-center justify-between rounded-lg border border-[#07875e] bg-white px-3 py-2">
                                <div className="flex items-center gap-2.5">
                                  <img
                                    src={selectedProviderObj.logoSrc}
                                    alt={selectedProviderObj.label}
                                    className="h-3 w-auto object-contain"
                                  />
                                  <span className="text-xs font-semibold text-gray-800">
                                    {selectedProviderObj.label}
                                  </span>
                                </div>
                              </div>

                              <div className="mt-1.5 flex justify-end">
                                <button
                                  type="button"
                                  onClick={() => setIsMethodExpanded(true)}
                                  className="inline-flex items-center gap-0.5 text-[11px] font-medium text-gray-400 transition hover:text-[#07875e]"
                                >
                                  <span>Lihat Lainnya</span>
                                  <span aria-hidden="true">&rsaquo;</span>
                                </button>
                              </div>
                            </div>
                          )}

                          {/* EXPANDED STATE */}
                          {showExpanded && (
                            <div className="border-t border-gray-100 px-3.5 pb-3.5 pt-2.5">
                              {payment === "credit-card" ? (
                                <div className="space-y-3">
                                  <div>
                                    <label className="block text-[11px] font-medium text-gray-700">
                                      Nomor Kartu
                                    </label>
                                    <div className="relative mt-1.5 flex items-center">
                                      <input
                                        type="text"
                                        inputMode="numeric"
                                        value={cardNumber}
                                        onChange={(e) =>
                                          setCardNumber(e.target.value)
                                        }
                                        placeholder="Masukkan nomor kartu"
                                        className="h-9 w-full rounded-md border border-gray-200 bg-white pl-3 pr-9 text-xs text-gray-800 placeholder:text-gray-400 focus:border-[#07875e] focus:outline-none"
                                      />
                                      <svg
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="1.7"
                                        className="pointer-events-none absolute right-2.5 size-4 text-gray-500"
                                      >
                                        <path d="M14.5 4h-5L7.6 6.2H4a2 2 0 0 0-2 2v9.8a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8.2a2 2 0 0 0-2-2h-3.6L14.5 4Z" />
                                        <circle cx="12" cy="13" r="3" />
                                      </svg>
                                    </div>
                                  </div>

                                  <div className="grid grid-cols-2 gap-3">
                                    <div>
                                      <label className="block text-[11px] font-medium text-gray-700">
                                        Tanggal Kadaluwarsa
                                      </label>
                                      <input
                                        type="text"
                                        value={cardExpiry}
                                        onChange={(e) =>
                                          setCardExpiry(e.target.value)
                                        }
                                        placeholder="MM/YY"
                                        className="mt-1.5 h-9 w-full rounded-md border border-gray-200 bg-white px-3 text-xs text-gray-800 placeholder:text-gray-400 focus:border-[#07875e] focus:outline-none"
                                      />
                                    </div>

                                    <div>
                                      <label className="block text-[11px] font-medium text-gray-700">
                                        Kode Keamanan
                                      </label>
                                      <input
                                        type="text"
                                        value={cardCvv}
                                        onChange={(e) =>
                                          setCardCvv(e.target.value)
                                        }
                                        placeholder="CVV/CVC"
                                        className="mt-1.5 h-9 w-full rounded-md border border-gray-200 bg-white px-3 text-xs text-gray-800 placeholder:text-gray-400 focus:border-[#07875e] focus:outline-none"
                                      />
                                    </div>
                                  </div>

                                  <div>
                                    <label className="block text-[11px] font-medium text-gray-700">
                                      Nama Pemilik Kartu
                                    </label>
                                    <input
                                      type="text"
                                      value={cardHolder}
                                      onChange={(e) =>
                                        setCardHolder(e.target.value)
                                      }
                                      placeholder="Nama Lengkap"
                                      className="mt-1.5 h-9 w-full rounded-md border border-gray-200 bg-white px-3 text-xs text-gray-800 placeholder:text-gray-400 focus:border-[#07875e] focus:outline-none"
                                    />
                                  </div>
                                </div>
                              ) : (
                                <>
                                  <div className="relative mb-2.5">
                                    <svg
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="1.8"
                                      className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-gray-400"
                                    >
                                      <circle cx="11" cy="11" r="7" />
                                      <path
                                        d="m20 20-3.5-3.5"
                                        strokeLinecap="round"
                                      />
                                    </svg>
                                    <input
                                      type="text"
                                      value={searchQuery}
                                      onChange={(e) =>
                                        setSearchQuery(e.target.value)
                                      }
                                      placeholder="Cari"
                                      className="h-8 w-full rounded-md border border-gray-200 bg-gray-50/60 pl-8 pr-3 text-xs text-gray-700 placeholder:text-gray-400 focus:border-[#07875e] focus:bg-white focus:outline-none"
                                    />
                                  </div>

                                  <div className="max-h-44 space-y-1 overflow-y-auto pr-0.5">
                                    {filteredProviders.length > 0 ? (
                                      filteredProviders.map((item) => {
                                        const picked = provider === item.id;
                                        return (
                                          <button
                                            key={item.id}
                                            type="button"
                                            onClick={() =>
                                              handleSelectProvider(item.id)
                                            }
                                            className={[
                                              "group flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left transition",
                                              picked
                                                ? "border border-[#07875e] bg-[#07875e]/[0.03]"
                                                : "border border-transparent hover:border-[#07875e]/50 hover:bg-[#eaf8f3]/40",
                                            ].join(" ")}
                                          >
                                            <div className="flex items-center gap-2.5">
                                              <img
                                                src={item.logoSrc}
                                                alt={item.label}
                                                className="h-3 w-auto object-contain"
                                              />
                                              <span className="text-xs font-semibold text-gray-800">
                                                {item.label}
                                              </span>
                                            </div>

                                            {picked ? (
                                              <span className="grid size-4 place-items-center rounded-full border-2 border-[#07875e]">
                                                <span className="size-2 rounded-full bg-[#07875e]" />
                                              </span>
                                            ) : (
                                              <span className="text-[11px] font-medium text-[#07875e] opacity-0 transition group-hover:opacity-100">
                                                {item.actionText}
                                              </span>
                                            )}
                                          </button>
                                        );
                                      })
                                    ) : (
                                      <p className="py-4 text-center text-xs text-gray-400">
                                        Metode tidak ditemukan.
                                      </p>
                                    )}
                                  </div>
                                </>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Summary Box */}
                  <div className="mt-4 rounded-xl bg-[#eaf8f3] px-4 py-3.5">
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span>Donasi</span>
                      <span className="font-medium text-gray-800">
                        {formatRupiah(nominal)}
                      </span>
                    </div>

                    <div className="mt-2 flex items-center justify-between text-xs text-gray-500">
                      <span>Biaya Layanan</span>
                      <span className="font-medium text-gray-800">Rp 0</span>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-gray-300/80 pt-3 text-sm font-bold text-gray-900">
                      <span>Total</span>
                      <span>{formatRupiah(nominal)}</span>
                    </div>
                  </div>

                  {/* CTA Button */}
                  <button
                    type="button"
                    onClick={handleContinuePayment}
                    className="mt-4 flex h-11 w-full cursor-pointer items-center justify-center rounded-xl bg-[#07875e] text-xs font-semibold text-white transition hover:bg-[#06734f] sm:text-sm"
                  >
                    Lanjutkan Pembayaran
                  </button>

                  <p className="mt-2.5 text-center text-[10px] leading-relaxed text-gray-400">
                    Dengan melakukan pembayaran, kamu menyetujui ketentuan layanan
                    dan kebijakan privasi Dondu.
                  </p>
                </div>
              )}

              {/* STEP 2: KODE PEMBAYARAN */}
              {step === 2 && (
                <div className="flex min-h-full flex-col justify-between pb-2">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="text-gray-700">Kadaluwarsa dalam</span>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-3 py-1 text-[11px] font-semibold text-white">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          className="size-3.5"
                        >
                          <circle cx="12" cy="13" r="8" />
                          <path d="M12 9v4l2.5 2.5" strokeLinecap="round" />
                          <path d="M9.5 3h5" strokeLinecap="round" />
                        </svg>
                        23:59:00
                      </span>
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="text-gray-700">Jatuh tempo pada</span>
                      <span className="font-semibold text-gray-900">
                        14 November 2026 &nbsp; 13.02 WIB
                      </span>
                    </div>

                    <div className="mt-3.5">
                      {payment === "qris" ? (
                        <QrisCodeBox />
                      ) : (
                        <div className="rounded-xl bg-[#eaf8f3] px-4 py-6 text-center">
                          <p className="text-xl font-bold tracking-wider text-gray-900 sm:text-2xl">
                            {virtualAccountCode}
                          </p>
                          <p className="mt-1.5 text-[11px] font-medium text-[#07875e]">
                            Silakan selesaikan pembayaran pada kanal yang
                            dipilih.
                          </p>
                        </div>
                      )}
                    </div>

                    <p className="mt-4 text-xs font-medium text-gray-700">
                      Ringkasan
                    </p>

                    <div className="mt-2 rounded-xl border border-dashed border-gray-300 bg-white px-4 py-3 text-xs">
                      <div className="flex items-center justify-between text-gray-500">
                        <span>Bank</span>
                        <span className="font-semibold text-gray-800">
                          {summaryBankLabel}
                        </span>
                      </div>

                      <div className="mt-2 flex items-center justify-between text-gray-500">
                        <span>Nominal</span>
                        <span className="font-medium text-gray-800">
                          {formatRupiah(nominal)}
                        </span>
                      </div>

                      {payment !== "qris" && (
                        <div className="mt-2 flex items-center justify-between text-gray-500">
                          <span>Virtual Account</span>
                          <span className="font-semibold text-gray-800">
                            {virtualAccountCode}
                          </span>
                        </div>
                      )}

                      <div className="mt-2 flex items-center justify-between text-gray-500">
                        <span>Batas Pembayaran</span>
                        <span className="font-semibold text-gray-800">
                          23:59 WIB
                        </span>
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t border-gray-200 pt-2.5 text-sm font-bold text-gray-900">
                        <span>Total</span>
                        <span>{formatRupiah(nominal)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4">
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="flex h-11 w-full cursor-pointer items-center justify-center rounded-xl bg-[#07875e] text-xs font-semibold text-white transition hover:bg-[#06734f] sm:text-sm"
                    >
                      Saya Sudah Membayar
                    </button>

                    <p className="mt-2.5 text-center text-[10px] leading-relaxed text-gray-400">
                      Dengan melakukan pembayaran, kamu menyetujui ketentuan layanan
                      dan kebijakan privasi Dondu.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}