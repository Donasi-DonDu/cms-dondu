import { useState, type FormEvent } from "react";
import { AuthInput } from "@/features/auth/components/AuthInput";

interface ChangePasswordFormProps {
  onSubmit?: (data: { password: string; confirmPassword: string }) => void;
  onSwitchToLogin?: () => void;
  submitting?: boolean;
}

interface PasswordFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}

function PasswordField({ id, label, value, onChange }: PasswordFieldProps) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-[10px] font-medium uppercase text-[#858585]"
      >
        {label}
      </label>

      <div className="relative">
        <input
          id={id}
          type={isVisible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoComplete="new-password"
          required
          className="h-10 w-full rounded-[10px] border border-[#BDBDBD] px-3 pr-11 text-sm outline-none transition focus:border-[#008F63] focus:ring-2 focus:ring-[#008F63]/10"
        />

        <button
          type="button"
          onClick={() => setIsVisible((prev) => !prev)}
          aria-label={isVisible ? "Sembunyikan password" : "Tampilkan password"}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#BDBDBD] transition hover:text-[#008F63]"
        >
          {isVisible ? (
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 3l18 18" />
              <path d="M10.6 10.6a2 2 0 002.8 2.8" />
              <path d="M9.9 5.2A11 11 0 0112 5c5 0 9 7 9 7a15 15 0 01-3.2 3.8" />
              <path d="M6.6 6.6C4.2 8.2 3 12 3 12s4 7 9 7a10 10 0 004-.9" />
            </svg>
          ) : (
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}

export default function ChangePasswordForm({
  onSubmit,
  onSwitchToLogin,
  submitting = false,
}: ChangePasswordFormProps) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (password !== confirmPassword) {
      setError("Password dan ulangi password tidak sama.");
      return;
    }

    setError("");
    onSubmit?.({ password, confirmPassword });
  };

  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-5">
        <h2 className="text-[26px] font-semibold leading-8 text-brand-600">
          Buat Password Baru
        </h2>

        <p className="mt-2 text-sm leading-[22px] text-ink">
          Lupa password? Jangan khawatir, atur ulang
          <br className="hidden sm:block" />
          password-mu dengan mudah di sini
        </p>
      </div>

      {/* Change Password Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <AuthInput
          id="change-password"
          label="Password Baru"
          type="password"
          autoComplete="new-password"
          placeholder="Masukkan password baru"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            setError("");
          }}
          required
        />

        <AuthInput
          id="confirm-change-password"
          label="Ulangi Password"
          type="password"
          autoComplete="new-password"
          placeholder="Ulangi password"
          value={confirmPassword}
          onChange={(event) => {
            setConfirmPassword(event.target.value);
            setError("");
          }}
          error={error}
          required
        />

        {/* Submit Button */}
        <button
          type="submit"
          disabled={submitting}
          className="mt-1 h-11 w-full rounded-[10px] bg-brand-600 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Menyimpan..." : "Konfirmasi"}
        </button>
      </form>

      {/* Login Link */}
     <p className="mt-4 text-center text-xs text-ink">
        Sudah Memiliki akun?
        <button
          type="button"
          onClick={onSwitchToLogin}
          className="ml-1 font-semibold text-brand-600 hover:underline"
        >
          Masuk
        </button>
      </p>

      {/* Disclaimer */}
      <p className="mt-3 px-1 text-center text-[10px] leading-[14px] text-muted">
        Dengan mengubah password di Dondu, kamu setuju untuk menjaga keamanan
        akun dan mematuhi kebijakan keamanan yang berlaku.
      </p>
    </div>
  );
}
