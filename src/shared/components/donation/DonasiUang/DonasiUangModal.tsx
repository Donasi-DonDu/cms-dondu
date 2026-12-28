import { useEffect, useMemo, useRef, useState } from "react";

import {
  createMoneyDonation,
  fetchMoneyDonationDetail,
  type CreateMoneyDonationResult,
} from "@/shared/api/donationsApi";
import { ApiError, formatError } from "@/shared/lib/api-client";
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

const PAYMENT_POLL_INTERVAL_MS = 12_000;
const PAYMENT_POLL_503_BACKOFF_MS = 30_000;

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
  const pollTimerRef = useRef<number | null>(null);
  const pollingStoppedRef = useRef(false);

  const clearPollTimer = () => {
    if (pollTimerRef.current !== null) {
      window.clearTimeout(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  };

  const resetAll = () => {
    clearPollTimer();
    pollingStoppedRef.current = false;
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
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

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
    if (!Number.isInteger(nominal) || nominal <= 0) {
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
      const initialStatus = result.paymentStatus.trim().toLowerCase();
      pollingStoppedRef.current = Boolean(
        initialStatus && initialStatus !== "pending",
      );
      setDonationResult(result);
      setStep(2);
    } catch (error) {
      if (error instanceof ApiError && error.status === 502) {
        setSubmitError(
          "Gateway pembayaran sedang bermasalah, transaksi belum dibuat. Silakan coba beberapa saat lagi.",
        );
      } else {
        setSubmitError(formatError(error));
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
      const normalizedStatus = latest.paymentStatus.trim().toLowerCase();
      setDonationResult((prev) =>
        latest.id ? latest : { ...latest, id: prev?.id ?? "" },
      );
      if (normalizedStatus === "paid") {
        pollingStoppedRef.current = true;
        clearPollTimer();
        setStep(3);
      } else if (normalizedStatus === "pending") {
        setStatusError(
          "Pembayaran belum terkonfirmasi (status: pending). Selesaikan pembayaran lalu coba periksa lagi.",
        );
      } else {
        pollingStoppedRef.current = true;
        clearPollTimer();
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

  const donationId = donationResult?.id ? String(donationResult.id) : "";

  useEffect(() => {
    if (!open || step !== 2 || !donationId || pollingStoppedRef.current) return;

    const controller = new AbortController();
    let cancelled = false;

    const scheduleNext = (delay = PAYMENT_POLL_INTERVAL_MS) => {
      if (cancelled || pollingStoppedRef.current) return;
      clearPollTimer();
      pollTimerRef.current = window.setTimeout(runCheck, delay);
    };

    const runCheck = async () => {
      if (cancelled || pollingStoppedRef.current) return;
      if (document.visibilityState === "hidden") {
        scheduleNext();
        return;
      }
      // Pemeriksaan manual sedang berjalan: jadwalkan ulang, jangan menumpuk.
      if (statusCheckLock.current) {
        scheduleNext();
        return;
      }
      statusCheckLock.current = true;
      let nextDelay: number | undefined;
      try {
        const latest = await fetchMoneyDonationDetail(donationId, controller.signal);
        if (cancelled) return;
        const normalizedStatus = latest.paymentStatus.trim().toLowerCase();
        if (normalizedStatus === "paid") {
          pollingStoppedRef.current = true;
          clearPollTimer();
          setDonationResult((prev) =>
            latest.id ? latest : { ...latest, id: prev?.id ?? donationId },
          );
          setStep(3);
          return;
        }
        if (normalizedStatus && normalizedStatus !== "pending") {
          pollingStoppedRef.current = true;
          clearPollTimer();
          setDonationResult((prev) =>
            latest.id ? latest : { ...latest, id: prev?.id ?? donationId },
          );
          setStatusError(
            `Transaksi berstatus "${latest.paymentStatus}" dan tidak dapat dilanjutkan.`,
          );
          return;
        }
        setDonationResult((prev) =>
          latest.id ? latest : { ...latest, id: prev?.id ?? donationId },
        );
      } catch (error) {
        if (
          cancelled ||
          (error instanceof DOMException && error.name === "AbortError")
        ) {
          return;
        }
        // Jika error 503 (Service Unavailable) atau 502 (gateway gagal), beri jeda
        // lebih lama sebelum coba lagi agar tidak spam request saat server down.
        if (error instanceof ApiError && (error.status === 502 || error.status === 503)) {
          console.warn(`Server temporarily unavailable (${error.status}), retrying in 30s...`);
          nextDelay = PAYMENT_POLL_503_BACKOFF_MS;
        }
      } finally {
        statusCheckLock.current = false;
        scheduleNext(nextDelay);
      }
    };

    scheduleNext();
    return () => {
      cancelled = true;
      controller.abort();
      clearPollTimer();
    };
  }, [open, step, donationId]);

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