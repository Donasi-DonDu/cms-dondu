import { useState, type FormEvent } from "react";
import { AuthInput } from "@/features/auth/components/AuthInput";

interface CreatePasswordFormProps {
  onSubmit?: (data: { password: string; confirmPassword: string }) => void;
  onSwitchToLogin?: () => void;
  submitting?: boolean;
}

export default function CreatePasswordForm({
  onSubmit,
  onSwitchToLogin,
  submitting = false,
}: CreatePasswordFormProps) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (password !== confirmPassword) {
      setError("Password dan ulangi password tidak cocok.");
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
          Buat Password
        </h2>

        <div className="mt-2 text-sm leading-[22px] text-ink">
          <p className="font-semibold">Sudah hampir selesai!</p>
          <p className="mt-1 text-muted">
            Buat password yang aman untuk melindungi akun Dondu dan menjaga
            keamanan aktivitas donasimu.
          </p>
        </div>
      </div>

      {/* Password Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <AuthInput
          label="Password Baru"
          id="create-password"
          type="password"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            setError("");
          }}
          autoComplete="new-password"
          placeholder="Masukkan password baru"
          required
        />

        <AuthInput
          label="Ulangi Password"
          id="confirm-password"
          type="password"
          value={confirmPassword}
          onChange={(event) => {
            setConfirmPassword(event.target.value);
            setError("");
          }}
          autoComplete="new-password"
          placeholder="Ulangi password"
          error={error}
          required
        />

        {/* Submit Button */}
        <button
          type="submit"
          disabled={submitting}
          className="mt-4 h-11 w-full rounded-[10px] bg-brand-600 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Memproses..." : "Konfirmasi"}
        </button>
      </form>

      {/* Login Link */}
      <p className="mt-4 text-center text-[13px] leading-5 text-ink">
        Sudah memiliki akun?{" "}
        <button
          type="button"
          onClick={onSwitchToLogin}
          className="font-semibold text-brand-600 hover:underline"
        >
          Masuk
        </button>
      </p>

      {/* Disclaimer */}
      <p className="mt-3 text-center text-[10px] leading-4 text-muted">
        Dengan membuat password di Dondu, kamu setuju untuk menjaga kerahasiaan
        akun dan mematuhi kebijakan keamanan yang berlaku.
      </p>
    </div>
  );
}
