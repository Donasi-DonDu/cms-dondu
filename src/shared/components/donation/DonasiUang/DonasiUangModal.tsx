import { useEffect, useMemo, useState } from "react";

import { createMoneyDonation } from "@/shared/api/donationsApi";
import "../donation-illustration.css";
import {
  EMPTY_CARD_FIELDS,
  PAYMENT_METHODS,
  PAYMENT_PROVIDERS,
  STEP_TITLES,
} from "./data";
import type {
  CardFields,
  DonasiUangModalProps,
  PaymentMethodId,
  ProviderOption,
  Step,
} from "./types";
import { Stepper } from "./components/Stepper";
import { StepAmount } from "./components/StepAmount";
import { StepPaymentCode } from "./components/StepPaymentCode";
import { StepSuccess } from "./components/StepSuccess";

export function DonasiUangModal({
  open,
  onClose,
  onViewHistory,
  campaignId,
  campaignTitle = "Kampanye Donasi",
}: DonasiUangModalProps) {
  const [step, setStep] = useState<Step>(1);
  const [nominal, setNominal] = useState(0);
  const [payment, setPayment] = useState<PaymentMethodId>("virtual-account");
  const [provider, setProvider] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isMethodExpanded, setIsMethodExpanded] = useState(false);
  const [card, setCard] = useState<CardFields>(EMPTY_CARD_FIELDS);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [paymentCode, setPaymentCode] = useState<string | undefined>(undefined);

  const resetAll = () => {
    setStep(1);
    setNominal(0);
    setPayment("virtual-account");
    setProvider("");
    setSearchQuery("");
    setIsMethodExpanded(false);
    setCard(EMPTY_CARD_FIELDS);
    setSubmitting(false);
    setSubmitError(null);
    setPaymentCode(undefined);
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
      } satisfies ProviderOption;
    }
    if (payment === "credit-card") {
      const cleanNum = card.number.replace(/\s+/g, "");
      const brandInfo = cleanNum.startsWith("5")
        ? { id: "Mastercard", label: "Mastercard", src: "/images/payments/jcb.svg" }
        : cleanNum.startsWith("3")
          ? { id: "American Express", label: "American Express", src: "/images/payments/ae.svg" }
          : { id: "VISA", label: "VISA", src: "/images/payments/visa.svg" };
      return {
        id: brandInfo.id,
        label: brandInfo.label,
        sublabel: card.holder || "Pemegang Kartu",
        logoSrc: brandInfo.src,
        actionText: "Pilih",
      } satisfies ProviderOption;
    }
    const list = PAYMENT_PROVIDERS[payment] ?? [];
    return list.find((p) => p.id === provider) ?? null;
  }, [payment, provider, card.number, card.holder]);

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

  const handleClose = () => {
    resetAll();
    onClose();
  };

  const handleViewHistory = () => {
    if (onViewHistory) {
      onViewHistory();
    }
    handleClose();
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

  const handleCardChange = (key: keyof CardFields, value: string) => {
    setCard((prev) => ({ ...prev, [key]: value }));
  };

  const handleContinuePayment = async () => {
    if (submitting) return;
    const effectiveNominal = nominal <= 0 ? 10000 : nominal;
    if (nominal <= 0) {
      setNominal(effectiveNominal);
    }
    const resolvedProvider =
      !provider && payment !== "qris" && payment !== "credit-card"
        ? (PAYMENT_PROVIDERS[payment][0]?.id ?? "")
        : provider;
    if (resolvedProvider && resolvedProvider !== provider) {
      setProvider(resolvedProvider);
    }

    const methodLabel =
      payment === "qris"
        ? "qris"
        : resolvedProvider || selectedPayment?.name || payment;

    setSubmitting(true);
    setSubmitError(null);
    try {
      const result = await createMoneyDonation({
        campaignId,
        amount: effectiveNominal,
        paymentMethod: methodLabel,
        provider: resolvedProvider || undefined,
      });
      setPaymentCode(result.paymentCode);
      setStep(2);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Gagal mengirim transaksi donasi. Silakan coba lagi.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const isCreditCardValid =
    card.number.replace(/\D/g, "").length >= 12 &&
    card.expiry.trim().length >= 4 &&
    card.cvv.trim().length >= 3 &&
    card.holder.trim().length >= 2;

  const summaryBankLabel =
    payment === "qris"
      ? "QRIS"
      : selectedProviderObj?.id || selectedPayment?.name || "BRI (BRIVA)";

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3 backdrop-blur-[1px] sm:p-5"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Modal Donasi Uang - ${campaignTitle}`}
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
          className="absolute top-5 right-5 z-30 grid size-8 place-items-center rounded-full text-gray-700 transition hover:bg-gray-100 hover:text-gray-900 sm:top-6 sm:right-6"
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

        <Stepper step={step} />

        {/* Main Content */}
        {step === 3 ? (
          /* STEP 3: DONASI BERHASIL (tanpa gambar) */
          <StepSuccess
            summaryBankLabel={summaryBankLabel}
            nominal={nominal}
            onViewHistory={handleViewHistory}
          />
        ) : (
          /* STEP 1 & STEP 2 */
          <div className="grid min-h-0 flex-1 grid-cols-1 gap-6 overflow-hidden pr-6 pl-0 sm:pr-8 lg:grid-cols-[0.98fr_1.02fr] lg:gap-10 lg:pr-10">
            {/* LEFT COLUMN */}
            <div className="flex min-h-0 flex-col justify-between overflow-hidden pt-4">
              <div className="relative z-10 shrink-0 pl-6 sm:pl-8 lg:pl-10">
                <h2 className="text-2xl font-bold tracking-tight text-[#07875e] sm:text-[26px]">
                  {STEP_TITLES[step].title}
                </h2>

                <p className="mt-1.5 text-xs leading-relaxed text-gray-600 sm:text-[13px]">
                  {STEP_TITLES[step].desc}
                </p>
              </div>

              <div className="relative mt-2 flex min-h-0 flex-1 items-end justify-start overflow-hidden">
                <img
                  src="/images/donation-illustration.svg"
                  alt="Ilustrasi donasi uang"
                  className="donation-illustration h-full w-full object-cover object-left-bottom"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white via-white/50 to-transparent"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-l from-white/80 via-transparent to-transparent"
                />
              </div>
            </div>

            {/* RIGHT COLUMN */}
            <div className="min-h-0 min-w-0 overflow-y-auto overscroll-contain pt-4 pb-6 pl-6 pr-1 sm:pl-8 lg:pl-0">
              {step === 1 && (
                <StepAmount
                  nominal={nominal}
                  payment={payment}
                  providerId={provider}
                  selectedProvider={selectedProviderObj}
                  searchQuery={searchQuery}
                  isExpanded={isMethodExpanded}
                  isCreditCardValid={isCreditCardValid}
                  filteredProviders={filteredProviders}
                  card={card}
                  submitting={submitting}
                  error={submitError}
                  onNominalChange={setNominal}
                  onSelectMethod={handleSelectMethodRow}
                  onSelectProvider={handleSelectProvider}
                  onSearchChange={setSearchQuery}
                  onExpand={() => setIsMethodExpanded(true)}
                  onCardChange={handleCardChange}
                  onContinue={handleContinuePayment}
                />
              )}

              {step === 2 && (
                <StepPaymentCode
                  payment={payment}
                  summaryBankLabel={summaryBankLabel}
                  nominal={nominal}
                  paymentCode={paymentCode}
                  onPaid={() => setStep(3)}
                />
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}