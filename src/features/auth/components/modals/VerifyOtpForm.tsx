import {
  useEffect,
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
const RESEND_SECONDS = 25;

export default function VerifyOtpForm({
  email,
  submitting = false,
  onSubmit,
  onResend,
  onCancel,
  onResetError,
}: VerifyOtpFormProps) {
  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [seconds, setSeconds] = useState(RESEND_SECONDS);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Hitung mundur seperti pada desain: "Tidak Menerima OTP? (25)".
  useEffect(() => {
    if (seconds <= 0) return;

    const timer = window.setTimeout(() => {
      setSeconds((current) => current - 1);
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [seconds]);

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
    setSeconds(RESEND_SECONDS);
    inputRefs.current[0]?.focus();
    onResend?.();
  };

  return (
    <div className="w-full">
      {/* Header */}
      <div>
        <h2 className="text-[clamp(21px,1.46vw,28px)] font-semibold leading-[1.25] text-[#06865d]">
          Verifikasi OTP
        </h2>

        <p className="mt-[clamp(8px,0.75vw,14px)] max-w-[34em] text-[clamp(13.5px,0.78vw,15px)] leading-[1.65] text-[#171717]">
          Silahkan buka email anda dan konfirmasi. Kami telah mengirimkan kode
          otp ke email
        </p>

        <p className="mt-[2px] text-[clamp(13.5px,0.78vw,15px)] font-semibold leading-[1.65] text-[#171717] break-all">
          {email}
        </p>
      </div>

      {/* OTP Inputs */}
      <div
        className="mt-[clamp(16px,1.35vw,26px)] flex flex-wrap items-center gap-[clamp(6px,0.55vw,10px)]"
        onPaste={handlePaste}
      >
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
            className="h-[clamp(46px,5vw,96px)] w-[clamp(44px,5.2vw,100px)] shrink-0 rounded-[10px] bg-[#e6e6e6] text-center text-[clamp(16px,1.35vw,26px)] font-semibold text-[#171717] outline-none transition focus:bg-[#dcdcdc] disabled:cursor-not-allowed disabled:opacity-60"
          />
        ))}
      </div>

      {/* Resend hint */}
      <div className="mt-[clamp(8px,0.75vw,14px)] flex justify-end">
        <p className="text-[12px] text-[#8a8a8a]">
          Tidak Menerima OTP?{" "}
          {seconds > 0 ? (
            <span className="font-semibold text-[#3d3d3d]">({seconds})</span>
          ) : null}
        </p>
      </div>

      {/* Kirim Ulang */}
      <button
        type="button"
        onClick={handleResend}
        disabled={submitting}
        className="mt-[10px] h-[clamp(38px,2.3vw,44px)] w-full rounded-[8px] bg-[#06865d] text-[clamp(12.5px,0.7vw,13px)] font-semibold text-white transition hover:bg-[#05724f] disabled:cursor-not-allowed disabled:opacity-60"
      >
        Kirim Ulang
      </button>

      <div className="mt-[clamp(8px,0.75vw,14px)] flex justify-center">
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="text-[clamp(11.5px,0.64vw,12px)] font-semibold text-[#06865d] transition hover:underline disabled:cursor-not-allowed disabled:opacity-60"
        >
          Kembali ke email
        </button>
      </div>
    </div>
  );
}
