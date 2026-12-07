import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ClipboardEvent,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { createPortal } from "react-dom";

import { Icon } from "@/shared/components/ui/Icon";
import {
  ApiError,
  formatError,
} from "@/shared/lib/api-client";
import {
  resendFundraiserOtp,
  sendFundraiserOtp,
  verifyFundraiserOtp,
} from "@/features/account/api/fundraiserApi";

export interface FundraiserEmailOtpStepProps {
  email: string;
  emailVerified: boolean;
  onEmailChange: (email: string) => void;
  onVerified: () => void;
  onBack: () => void;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const OTP_LENGTH = 6;
const INITIAL_COUNTDOWN = 25;

function maskEmail(rawEmail: string): string {
  const trimmed = rawEmail.trim();
  const atIndex = trimmed.indexOf("@");
  if (atIndex <= 0) return trimmed;

  const local = trimmed.slice(0, atIndex);
  const domain = trimmed.slice(atIndex);
  const visibleCount = local.length <= 2 ? 1 : 2;
  return `${local.slice(0, visibleCount)}***${domain}`;
}

export function FundraiserEmailOtpStep({
  email,
  emailVerified,
  onEmailChange,
  onVerified,
  onBack,
}: FundraiserEmailOtpStepProps) {
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [otp, setOtp] = useState<string[]>(() => Array(OTP_LENGTH).fill(""));
  const [seconds, setSeconds] = useState(INITIAL_COUNTDOWN);
  const [verifying, setVerifying] = useState(false);
  const [sending, setSending] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);
  const autoVerifyTimerRef = useRef<number | null>(null);
  const verifyingRef = useRef(false);

  const maskedEmail = useMemo(() => maskEmail(email), [email]);

  const clearAutoVerifyTimer = useCallback(() => {
    if (autoVerifyTimerRef.current !== null) {
      window.clearTimeout(autoVerifyTimerRef.current);
      autoVerifyTimerRef.current = null;
    }
  }, []);

  const closeModal = useCallback(() => {
    clearAutoVerifyTimer();
    verifyingRef.current = false;
    setModalOpen(false);
    setVerifying(false);
    setModalError(null);
  }, [clearAutoVerifyTimer]);

  /**
   * Verifikasi 6 digit ke `POST /fundraiser-verification/verify-otp`.
   * Offline (status 0) → tetap lanjut seperti mode lokal agar pengguna
   * tidak terkunci; galat lain → tampilkan pesan & minta ulangi.
   */
  const verifyOtp = useCallback(
    async (code: string) => {
      if (verifyingRef.current) return;
      verifyingRef.current = true;
      setVerifying(true);
      setModalError(null);

      try {
        await verifyFundraiserOtp(email, code);
      } catch (err) {
        verifyingRef.current = false;
        setVerifying(false);

        if (err instanceof ApiError && err.status === 0) {
          // Offline — lanjutkan verifikasi lokal.
        } else {
          setModalError(formatError(err));
          setOtp(Array(OTP_LENGTH).fill(""));
          otpRefs.current[0]?.focus();
          return;
        }
      }

      clearAutoVerifyTimer();
      autoVerifyTimerRef.current = window.setTimeout(() => {
        verifyingRef.current = false;
        setModalOpen(false);
        setVerifying(false);
        onVerified();
      }, 350);
    },
    [clearAutoVerifyTimer, email, onVerified],
  );

  useEffect(() => {
    if (!modalOpen) return;

    const focusTimer = window.setTimeout(() => {
      otpRefs.current[0]?.focus();
    }, 50);

    return () => window.clearTimeout(focusTimer);
  }, [modalOpen]);

  useEffect(() => {
    if (!modalOpen || seconds <= 0) return;

    const intervalId = window.setInterval(() => {
      setSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [modalOpen, seconds]);

  useEffect(() => {
    if (!modalOpen) return;

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        closeModal();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [modalOpen, closeModal]);

  useEffect(() => {
    return () => clearAutoVerifyTimer();
  }, [clearAutoVerifyTimer]);

  const handleOpenOtpModal = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) {
      setError("Masukkan alamat email aktif Anda.");
      return;
    }
    if (!EMAIL_REGEX.test(trimmed)) {
      setError("Format email tidak valid. Contoh: saya@gmail.com");
      return;
    }

    setError(null);
    setSending(true);
    setModalError(null);

    try {
      await sendFundraiserOtp(trimmed);
    } catch (err) {
      // Offline (status 0) → tetap buka modal (mode lokal); galat server → tampilkan.
      if (!(err instanceof ApiError && err.status === 0)) {
        setError(formatError(err));
        setSending(false);
        return;
      }
    }

    setOtp(Array(OTP_LENGTH).fill(""));
    setSeconds(INITIAL_COUNTDOWN);
    setVerifying(false);
    setSending(false);
    setModalOpen(true);
  };

  const handleOtpChange = (index: number, rawValue: string) => {
    const digits = rawValue.replace(/\D/g, "");
    if (!digits) {
      const nextOtp = [...otp];
      nextOtp[index] = "";
      setOtp(nextOtp);
      return;
    }

    if (digits.length > 1) {
      const nextOtp = [...otp];
      for (let i = 0; i < OTP_LENGTH - index && i < digits.length; i++) {
        nextOtp[index + i] = digits[i];
      }
      setOtp(nextOtp);
      const nextFocus = Math.min(index + digits.length, OTP_LENGTH - 1);
      otpRefs.current[nextFocus]?.focus();

      if (nextOtp.join("").length === OTP_LENGTH) {
        void verifyOtp(nextOtp.join(""));
      }
      return;
    }

    const nextOtp = [...otp];
    nextOtp[index] = digits;
    setOtp(nextOtp);

    if (index < OTP_LENGTH - 1) {
      otpRefs.current[index + 1]?.focus();
    }

    if (nextOtp.join("").length === OTP_LENGTH) {
      void verifyOtp(nextOtp.join(""));
    }
  };

  const handleOtpKeyDown = (
    index: number,
    event: KeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === "Backspace") {
      if (otp[index]) {
        const nextOtp = [...otp];
        nextOtp[index] = "";
        setOtp(nextOtp);
        return;
      }
      if (index > 0) {
        const nextOtp = [...otp];
        nextOtp[index - 1] = "";
        setOtp(nextOtp);
        otpRefs.current[index - 1]?.focus();
      }
    } else if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      otpRefs.current[index - 1]?.focus();
    } else if (event.key === "ArrowRight" && index < OTP_LENGTH - 1) {
      event.preventDefault();
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpPaste = (event: ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault();
    const pastedDigits = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, OTP_LENGTH);

    if (!pastedDigits) return;

    const nextOtp = Array(OTP_LENGTH).fill("");
    for (let i = 0; i < pastedDigits.length; i++) {
      nextOtp[i] = pastedDigits[i];
    }
    setOtp(nextOtp);

    const focusIdx = Math.min(pastedDigits.length, OTP_LENGTH) - 1;
    otpRefs.current[Math.max(0, focusIdx)]?.focus();

    if (pastedDigits.length === OTP_LENGTH) {
      void verifyOtp(nextOtp.join(""));
    }
  };

  const handleResend = async () => {
    if (seconds > 0) return;
    clearAutoVerifyTimer();
    setOtp(Array(OTP_LENGTH).fill(""));
    setSeconds(INITIAL_COUNTDOWN);
    setVerifying(false);
    setModalError(null);
    otpRefs.current[0]?.focus();

    try {
      await resendFundraiserOtp(email);
    } catch (err) {
      // Offline (status 0) diabaikan; galat server ditampilkan di modal.
      if (!(err instanceof ApiError && err.status === 0)) {
        setModalError(formatError(err));
      }
    }
  };

  return (
    <div>
      <h1 className="text-[18px] font-semibold text-black sm:text-[20px]">
        Verifikasi Email
      </h1>
      <p className="mt-1 text-[13.5px] text-black/75 sm:text-[14px]">
        Gunakan email aktif untuk menerima kode verifikasi.
      </p>

      <form
        onSubmit={handleOpenOtpModal}
        noValidate
        className="mt-6 rounded-[12px] border border-black/20 bg-white p-5 sm:p-7"
      >
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="fundraiser-email"
            className="block text-[14px] font-medium text-black"
          >
            Email
          </label>
          {emailVerified ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#edf9f6] px-2.5 py-0.5 text-[12px] font-medium text-[#06865D]">
              <Icon name="check-circle" size={14} />
              Email terverifikasi
            </span>
          ) : null}
        </div>

        <input
          id="fundraiser-email"
          type="email"
          value={email}
          onChange={(event) => {
            onEmailChange(event.target.value);
            if (error) setError(null);
          }}
          placeholder="saya@gmail.com"
          autoComplete="email"
          aria-invalid={error ? "true" : "false"}
          aria-describedby={error ? "fundraiser-email-error" : undefined}
          className={[
            "mt-2 h-[48px] w-full rounded-[10px] border bg-white px-4 text-[14px] text-black placeholder:text-black/40 transition-colors focus:outline-none",
            error
              ? "border-red-500 focus:border-red-600"
              : "border-black/25 focus:border-[#06865D]",
          ].join(" ")}
        />

        {error ? (
          <p
            id="fundraiser-email-error"
            role="alert"
            className="mt-2 text-[13px] text-red-600"
          >
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={sending}
          className={[
            "mt-5 inline-flex h-[48px] w-full items-center justify-center rounded-[10px] px-6 text-[14px] font-semibold text-white shadow-sm transition-all duration-200 ease-out active:scale-[0.99] motion-reduce:transition-none",
            sending
              ? "cursor-not-allowed bg-[#06865D]/75"
              : "cursor-pointer bg-[#06865D] hover:bg-brand-600",
          ].join(" ")}
        >
          {sending ? "Mengirim kode..." : "Verifikasi"}
        </button>

        <div className="mt-4 flex justify-center">
          <button
            type="button"
            onClick={onBack}
            className="cursor-pointer text-[13.5px] font-medium text-black/60 transition-colors hover:text-black"
          >
            Kembali
          </button>
        </div>
      </form>

      {modalOpen && typeof document !== "undefined"
        ? createPortal(
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-[2px]"
              onClick={(event) => {
                if (event.target === event.currentTarget) {
                  closeModal();
                }
              }}
            >
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="otp-modal-title"
                className="relative w-full max-w-[460px] rounded-[16px] bg-white p-6 shadow-2xl sm:p-8"
              >
                <button
                  type="button"
                  onClick={closeModal}
                  aria-label="Tutup modal verifikasi OTP"
                  className="absolute top-4 right-4 inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-black/45 transition-colors hover:bg-black/5 hover:text-black"
                >
                  <Icon name="close" size={18} />
                </button>

                <h2
                  id="otp-modal-title"
                  className="text-[20px] font-bold text-[#06865D]"
                >
                  Verifikasi OTP
                </h2>
                <p className="mt-2 text-[13.5px] leading-relaxed text-black/75 sm:text-[14px]">
                  Silahkan buka email anda dan konfirmasi. Kami telah
                  mengirimkan kode otp ke email{" "}
                  <span className="font-semibold text-black">
                    {maskedEmail}
                  </span>
                </p>

                <div
                  className="mt-6 grid grid-cols-6 gap-2 sm:gap-3"
                  aria-label="Masukkan 6 digit kode OTP"
                >
                  {otp.map((digit, index) => (
                    <input
                      key={index}
                      ref={(el) => {
                        otpRefs.current[index] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      autoComplete={index === 0 ? "one-time-code" : "off"}
                      maxLength={1}
                      value={digit}
                      onChange={(event) =>
                        handleOtpChange(index, event.target.value)
                      }
                      onKeyDown={(event) => handleOtpKeyDown(index, event)}
                      onPaste={handleOtpPaste}
                      aria-label={`Digit OTP ${index + 1}`}
                      className="h-[52px] w-full rounded-[10px] border border-transparent bg-[#efefef] text-center text-[18px] font-semibold text-black transition-colors focus:border-[#06865D] focus:bg-white focus:outline-none sm:h-[56px]"
                    />
                  ))}
                </div>

                <div className="mt-3 flex items-center justify-end gap-1.5 text-[12.5px]">
                  <span className="text-black/65">Tidak Menerima OTP?</span>
                  <span className="font-medium text-red-600">({seconds})</span>
                </div>

                {modalError ? (
                  <p
                    role="alert"
                    className="mt-2 text-[13px] text-red-600"
                  >
                    {modalError}
                  </p>
                ) : null}

                <button
                  type="button"
                  disabled={seconds > 0 || verifying}
                  onClick={handleResend}
                  className={[
                    "mt-5 inline-flex h-[46px] w-full items-center justify-center rounded-[10px] px-6 text-[14px] font-semibold text-white transition-all duration-200 ease-out motion-reduce:transition-none",
                    verifying || seconds === 0
                      ? "cursor-pointer bg-[#06865D] hover:bg-brand-600 active:scale-[0.99]"
                      : "cursor-not-allowed bg-[#06865D]/75",
                  ].join(" ")}
                >
                  {verifying ? "Memverifikasi..." : "Kirim Ulang"}
                </button>
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
