import { useEffect, useMemo, useRef, useState } from "react";

import {
  createMoneyDonation,
  fetchMoneyDonationDetail,
  type CreateMoneyDonationResult,
} from "@/shared/api/donationsApi";
import { formatError } from "@/shared/lib/api-client";
import "../donation-illustration.css";
import {
  MIN_DONATION_AMOUNT,
  PAYMENT_METHODS,
  PAYMENT_PROVIDERS,
  STEP_TITLES,
  formatRupiah,
} from "./data";
import type {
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
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [donationResult, setDonationResult] = useState<CreateMoneyDonationResult | null>(null);
  const [checkingStatus, setCheckingStatus] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);
  const statusCheckLock = useRef(false);

  const resetAll = () => {
    setStep(1);
    setNominal(0);
    setPayment("virtual-account");
    setProvider("");
    setSearchQuery("");
    setIsMethodExpanded(false);
    setIsAnonymous(false);
    setMessage("");
    setSubmitting(false);
    setSubmitError(null);
    setDonationResult(null);
    setCheckingStatus(false);
    setStatusError(null);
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
        id: "qris",
        label: "QRIS",
        sublabel: "Scan QR Code Pembayaran",
        logoSrc: "/images/payments/qris.svg",
        actionText: "Pilih",
      } satisfies ProviderOption;
    }
    const list = PAYMENT_PROVIDERS[payment] ?? [];
    return list.find((p) => p.id === provider) ?? null;
  }, [payment, provider]);

  const filteredProviders = useMemo(() => {
    if (payment === "qris") return [];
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
      setProvider("qris");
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

  const handleNominalChange = (value: number) => {
    setNominal(value);
    if (submitError) setSubmitError(null);
  };

  const handleContinuePayment = async () => {
    if (submitting) return;
    if (nominal <= 0) {
      setSubmitError("Masukkan nominal donasi terlebih dahulu.");
      return;
    }
    if (nominal < MIN_DONATION_AMOUNT) {
      setSubmitError(`Nominal minimal ${formatRupiah(MIN_DONATION_AMOUNT)}.`);
      return;
    }
    const effectiveNominal = nominal;
    const resolvedProvider =
      !provider && payment !== "qris"
        ? (PAYMENT_PROVIDERS[payment][0]?.id ?? "")
        : provider;
    if (resolvedProvider && resolvedProvider !== provider) {
      setProvider(resolvedProvider);
    }

    const methodCode = payment === "qris" ? "qris" : resolvedProvider;

    setSubmitting(true);
    setSubmitError(null);
    setStatusError(null);
    try {
      const result = await createMoneyDonation({
        campaignId,
        amount: effectiveNominal,
        paymentMethod: methodCode,
        isAnonymous,
        message: message.trim() || undefined,
      });
      setDonationResult(result);
      setStep(2);
    } catch (error) {
      const rawMessage = formatError(error);
      if (methodCode === "ovo" && /hp|nomor|phone|telfon/i.test(rawMessage)) {
        setSubmitError(
          "Nomor HP di profil Anda belum terisi. Lengkapi nomor HP pada halaman profil untuk melanjutkan pembayaran OVO.",
        );
      } else {
        setSubmitError(rawMessage);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckPaymentStatus = async () => {
    if (checkingStatus || statusCheckLock.current) return;
    if (!donationResult?.id) {
      setStatusError("ID transaksi tidak tersedia untuk memeriksa status pembayaran.");
      return;
    }

    statusCheckLock.current = true;
    setCheckingStatus(true);
    setStatusError(null);
    try {
      const latest = await fetchMoneyDonationDetail(donationResult.id);
      setDonationResult(latest);
      if (latest.paymentStatus === "paid") {
        setStep(3);
      } else if (latest.paymentStatus === "pending") {
        setStatusError(
          "Pembayaran belum terkonfirmasi (status: pending). Selesaikan pembayaran lalu coba periksa lagi.",
        );
      } else {
        setStatusError(
          `Transaksi berstatus "${latest.paymentStatus}" dan tidak dapat dilanjutkan.`,
        );
      }
    } catch (error) {
      setStatusError(formatError(error));
    } finally {
      statusCheckLock.current = false;
      setCheckingStatus(false);
    }
  };

  useEffect(() => {
    if (!open || step !== 2 || !donationResult?.id) return;

    const donationId = donationResult.id;
    const controller = new AbortController();
    let cancelled = false;
    let stopped = false;
    let timerId = 0;
    const startedAt = Date.now();

    const scheduleNext = () => {
      if (cancelled || stopped) return;
      const delay = Date.now() - startedAt < 60_000 ? 5_000 : 15_000;
      timerId = window.setTimeout(runCheck, delay);
    };

    const runCheck = async () => {
      if (cancelled || stopped) return;
      // Pemeriksaan manual sedang berjalan: jadwalkan ulang, jangan menumpuk.
      if (statusCheckLock.current) {
        scheduleNext();
        return;
      }
      statusCheckLock.current = true;
      try {
        const latest = await fetchMoneyDonationDetail(donationId, controller.signal);
        if (cancelled) return;
        if (latest.paymentStatus === "paid") {
          stopped = true;
          setDonationResult(latest);
          setStep(3);
          return;
        }
        if (latest.paymentStatus !== "pending") {
          stopped = true;
          setStatusError(
            `Transaksi berstatus "${latest.paymentStatus}" dan tidak dapat dilanjutkan.`,
          );
          return;
        }
        setDonationResult(latest);
      } catch (error) {
        // Jika error 503 (Service Unavailable), beri jeda lebih lama sebelum coba lagi
        // agar tidak spam request saat server down.
        if (typeof error === 'object' && error !== null && 'status' in error && error.status === 503) {
          console.warn("Server temporarily unavailable (503), retrying in 30s...");
          timerId = window.setTimeout(runCheck, 30_000);
          return;
        }
      } finally {
        statusCheckLock.current = false;
        scheduleNext();
      }
    };

    timerId = window.setTimeout(runCheck, 5_000);
    return () => {
      cancelled = true;
      controller.abort();
      window.clearTimeout(timerId);
    };
  }, [open, step, donationResult?.id]);

  const summaryBankLabel =
    payment === "qris"
      ? "QRIS"
      : selectedProviderObj?.label || selectedPayment?.name || "BRIVA";

  const summaryLogoSrc =
    selectedProviderObj?.logoSrc ??
    selectedPayment?.logos[0]?.src ??
    "/images/payments/qris.svg";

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
            summaryLogoSrc={summaryLogoSrc}
            nominal={donationResult?.amount ?? nominal}
            totalAmount={donationResult?.totalAmount}
            transactionCode={donationResult?.transactionCode}
            paidAt={donationResult?.paidAt}
            onViewHistory={handleViewHistory}
          />
        ) : (
          /* STEP 1 & STEP 2 */
          <div className="grid min-h-0 flex-1 grid-cols-1 grid-rows-[auto_minmax(0,1fr)] gap-3 overflow-hidden pr-6 pl-0 sm:pr-8 lg:grid-cols-[0.98fr_1.02fr] lg:grid-rows-none lg:gap-10 lg:pr-10">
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

              <div className="relative mt-2 hidden min-h-0 flex-1 items-end justify-start overflow-hidden lg:flex">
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
            {/* pr-4: ruang kanan cukup lebar supaya konten (kotak QRIS dsb.)
                tidak tertimpa scrollbar overlay yang menempel di tepi kanan —
                kalau tertimpa, kotak putih QR jadi terlihat meleset ke kanan. */}
            <div className="min-h-0 min-w-0 overflow-y-auto overscroll-contain pt-4 pb-6 pl-6 pr-4 sm:pl-8 lg:pl-0">
              {step === 1 && (
                <StepAmount
                  nominal={nominal}
                  payment={payment}
                  providerId={provider}
                  selectedProvider={selectedProviderObj}
                  searchQuery={searchQuery}
                  isExpanded={isMethodExpanded}
                  filteredProviders={filteredProviders}
                  isAnonymous={isAnonymous}
                  message={message}
                  submitting={submitting}
                  error={submitError}
                  onNominalChange={handleNominalChange}
                  onSelectMethod={handleSelectMethodRow}
                  onSelectProvider={handleSelectProvider}
                  onSearchChange={setSearchQuery}
                  onExpand={() => setIsMethodExpanded(true)}
                  onAnonymousChange={setIsAnonymous}
                  onMessageChange={setMessage}
                  onContinue={handleContinuePayment}
                />
              )}

              {step === 2 && (
                <StepPaymentCode
                  payment={payment}
                  summaryBankLabel={summaryBankLabel}
                  summaryLogoSrc={summaryLogoSrc}
                  nominal={donationResult?.amount ?? nominal}
                  serviceFee={donationResult?.serviceFee}
                  totalAmount={donationResult?.totalAmount}
                  transactionCode={donationResult?.transactionCode}
                  paymentCode={donationResult?.paymentCode}
                  paymentUrl={donationResult?.paymentUrl}
                  qrCode={donationResult?.qrCode}
                  expiresAt={donationResult?.expiresAt}
                  checkingStatus={checkingStatus}
                  statusError={statusError}
                  onPaid={handleCheckPaymentStatus}
                />
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}