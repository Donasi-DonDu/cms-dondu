import { useState, type FormEvent } from "react";
import { AuthInput } from "@/features/auth/components/AuthInput";
import { validateEmailField } from "@/features/auth/validation";

interface ForgotPasswordFormProps {
  onSubmit?: (data: { email: string }) => void;
  onCancel?: () => void;
  submitting?: boolean;
}

export default function ForgotPasswordForm({
  onSubmit,
  onCancel,
  submitting = false,
}: ForgotPasswordFormProps) {
  const [email, setEmail] = useState("");
  const [fieldError, setFieldError] = useState<string | undefined>(undefined);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const error = validateEmailField(email);
    if (error) {
      setFieldError(error);
      return;
    }

    setFieldError(undefined);
    onSubmit?.({ email: email.trim() });
  };

  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-[clamp(14px,1.35vw,26px)]">
        <h2 className="text-[clamp(21px,1.46vw,28px)] font-semibold leading-[1.25] text-[#06865d]">
          Lupa Password?
        </h2>

        <p className="mt-[clamp(8px,0.75vw,14px)] max-w-[34em] text-[clamp(13.5px,0.78vw,15px)] leading-[1.65] text-[#171717]">
          Masukkan email yang terdaftar di akun Dondu, kami akan mengirimkan
          kode OTP untuk mengatur ulang password-mu.
        </p>
      </div>

      {/* Forgot Password Form */}
      <form onSubmit={handleSubmit} noValidate>
        <AuthInput
          id="forgot-password-email"
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="xxxx@gmail.com"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (fieldError) setFieldError(undefined);
          }}
          error={fieldError}
          required
        />

        {/* Buttons */}
        <div className="mt-[clamp(16px,1.35vw,26px)] flex flex-wrap items-center justify-end gap-[10px]">
          <button
            type="button"
            onClick={onCancel}
            className="h-[clamp(38px,2.3vw,44px)] rounded-[8px] border border-[#bdbdbd] px-[clamp(18px,1.35vw,26px)] text-[clamp(12.5px,0.7vw,13px)] font-medium text-[#171717] transition hover:bg-[#f5f5f5]"
          >
            Kembali
          </button>

          <button
            type="submit"
            disabled={submitting}
            className="h-[clamp(38px,2.3vw,44px)] min-w-[110px] rounded-[8px] bg-[#06865d] px-[clamp(18px,1.35vw,26px)] text-[clamp(12.5px,0.7vw,13px)] font-semibold text-white transition hover:bg-[#05724f] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Mengirim..." : "Kirim"}
          </button>
        </div>
      </form>
    </div>
  );
}
