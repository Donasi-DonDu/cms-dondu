import {
  useRef,
  useState,
  type ClipboardEvent,
  type KeyboardEvent,
} from "react";

interface VerifyOtpFormProps {
  email: string;
  /** Saat true, kotak OTP dinonaktifkan agar kode tidak dikirim ganda. */
  submitting?: boolean;
  onSubmit?: (otp: string) => void;
  onResend?: () => void;
  onCancel?: () => void;
  /** Dipanggil tiap user mengubah kode, untuk membersihkan pesan error. */
  onResetError?: () => void;
}

const OTP_LENGTH = 6;

export default function VerifyOtpForm({
  email,
  submitting = false,
  onSubmit,
  onResend,
  onCancel,
  onResetError,
}: VerifyOtpFormProps) {
  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(""));

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const otpCode = otp.join("");
  const isComplete = otp.every((digit) => digit !== "");

  /** Kirim kode hanya sekali — abaikan selama proses berjalan. */
  const submitCode = (code: string) => {
    if (submitting) return;
    onSubmit?.(code);
  };

    const handleChange = (index: number, value: string) => {
    onResetError?.();

    const digit = value.replace(/\D/g, "").slice(-1);
    const updatedOtp = [...otp];

    updatedOtp[index] = digit;
    setOtp(updatedOtp);

    if (digit && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }

    if (updatedOtp.every((item) => item !== "")) {
      submitCode(updatedOtp.join(""));
    }
  };

  const handleKeyDown = (
    index: number,
    event: KeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }

    if (event.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }

    if (event.key === "ArrowRight" && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (event: ClipboardEvent<HTMLDivElement>) => {
    event.preventDefault();
    onResetError?.();

    const pastedValue = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, OTP_LENGTH);

    if (!pastedValue) return;

    const updatedOtp = Array(OTP_LENGTH).fill("");

    pastedValue.split("").forEach((digit, index) => {
      updatedOtp[index] = digit;
    });

    setOtp(updatedOtp);

    const nextIndex = Math.min(pastedValue.length, OTP_LENGTH - 1);

    inputRefs.current[nextIndex]?.focus();

    if (pastedValue.length === OTP_LENGTH) {
      submitCode(pastedValue);
    }
  };

  const handleResend = () => {
    if (submitting) return;
    onResetError?.();
    setOtp(Array(OTP_LENGTH).fill(""));
    inputRefs.current[0]?.focus();
    onResend?.();
  };

  return (
    <div className="w-full">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-[26px] font-semibold leading-8 text-brand-600">
          Verifikasi OTP
        </h2>

        <div className="mt-3 space-y-1">
          <p className="text-sm leading-[22px] text-muted">
            Kami telah mengirimkan kode OTP ke email
          </p>

          <p className="text-sm font-semibold leading-5 text-ink">{email}</p>
        </div>
      </div>

      {/* OTP Inputs */}
      <div className="mt-16 flex justify-center gap-2" onPaste={handlePaste}>
        {otp.map((digit, index) => (
          <input
            key={index}
            ref={(element) => {
              inputRefs.current[index] = element;
            }}
            type="text"
            inputMode="numeric"
            autoComplete={index === 0 ? "one-time-code" : "off"}
            maxLength={1}
            value={digit}
            onChange={(event) => handleChange(index, event.target.value)}
            onKeyDown={(event) => handleKeyDown(index, event)}
            aria-label={`Digit OTP ${index + 1}`}
            disabled={submitting}
            className="h-[67px] w-[61px] rounded-[15px] border border-line bg-white text-center text-xl font-semibold text-ink outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15 disabled:cursor-not-allowed disabled:opacity-60"
          />
        ))}
      </div>

      {/* Verifikasi */}
      <button
        type="button"
        disabled={!isComplete || submitting}
        onClick={() => submitCode(otpCode)}
        className="mt-8 h-11 w-full rounded-[10px] bg-brand-600 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? "Memverifikasi..." : "Verifikasi"}
      </button>

      {/* Resend OTP */}
      <div className="mt-6 text-center">
        <p className="text-sm text-muted">Tidak menerima kode OTP?</p>

        <button
          type="button"
          onClick={handleResend}
          disabled={submitting}
          className="mt-3 text-[11px] font-medium text-brand-600 hover:underline disabled:cursor-not-allowed disabled:opacity-60"
        >
          Kirim Ulang
        </button>
      </div>

      {/* Kembali */}
      <div className="mt-4 text-center">
        <button
          type="button"
          onClick={onCancel}
          className="text-xs font-semibold text-muted transition hover:text-brand-600"
        >
          Kembali ke email
        </button>
      </div>
    </div>
  );
}
