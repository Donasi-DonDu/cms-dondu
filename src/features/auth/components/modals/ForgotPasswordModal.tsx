import { useState, type FormEvent } from "react";
import { AuthInput } from "@/features/auth/components/AuthInput";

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

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    onSubmit?.({ email });
  };

  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-5">
        <h2 className="text-[26px] font-semibold leading-8 text-brand-600">
          Lupa Password?
        </h2>

        <p className="mt-2 text-sm leading-[22px] text-ink">
          Masukkan email yang terdaftar di akun Dondu, kami akan mengirimkan
          kode OTP untuk mengatur ulang password-mu.
        </p>
      </div>

      {/* Forgot Password Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <AuthInput
          id="forgot-password-email"
          label="Alamat Email"
          type="email"
          autoComplete="email"
          placeholder="nama@email.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />

        {/* Submit Button */}
        <button
          type="submit"
          disabled={submitting}
          className="h-11 w-full rounded-[10px] bg-brand-600 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Mengirim..." : "Kirim"}
        </button>
      </form>

      {/* Cancel Button */}
      <div className="mt-2 text-center">
        <button
          type="button"
          onClick={onCancel}
          className="text-xs font-semibold text-brand-600 transition hover:underline"
        >
          Batal
        </button>
      </div>

      {/* Disclaimer */}
      <p className="mt-4 px-1 text-center text-[10px] leading-[14px] text-muted">
        Dengan mengirimkan email melalui Dondu, kamu menyetujui penggunaan data
        sesuai dengan kebijakan privasi dan ketentuan layanan yang berlaku.
      </p>
    </div>
  );
}
