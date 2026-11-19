import { useState, type FormEvent } from "react";
import { AuthInput } from "@/features/auth/components/AuthInput";

interface LoginFormProps {
  onSubmit?: (data: { username: string; password: string }) => void;
  onSwitchToRegister?: () => void;
  onSwitchToForgotPassword?: () => void;
  onLoginViaEmail?: () => void;
  submitting?: boolean;
}

export default function LoginForm({
  onSubmit,
  onSwitchToRegister,
  onSwitchToForgotPassword,
  onLoginViaEmail,
  submitting = false,
}: LoginFormProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit?.({ username: username.trim(), password });
  };

  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-5">
        <h2 className="text-[26px] font-semibold leading-8 text-brand-600">
          Selamat Datang Kembali!
        </h2>
        <p className="mt-2 text-sm leading-[22px] text-muted">
          Masuk ke akunmu dan lanjutkan perjalanan untuk menyalurkan kebaikan
          melalui Dondu.
        </p>
      </div>

      {/* Login Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <AuthInput
          label="Username"
          id="login-username"
          type="text"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          autoComplete="username"
          placeholder="Masukkan username"
          required
        />

        <div>
          <AuthInput
            label="Password"
            id="login-password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            placeholder="Masukkan password"
            required
          />

          <div className="mt-2 flex justify-end">
            <button
              type="button"
              onClick={onSwitchToForgotPassword}
              className="text-[11px] font-medium text-brand-600 hover:underline"
            >
              Lupa Password?
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="h-11 w-full rounded-[10px] bg-brand-600 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Memproses..." : "Masuk"}
        </button>
      </form>

      {/* Divider */}
      <div className="my-4 flex items-center gap-8">
        <div className="h-px flex-1 bg-line" />
        <span className="shrink-0 text-[9px] font-medium uppercase tracking-wide text-muted">
          atau masuk dengan
        </span>
        <div className="h-px flex-1 bg-line" />
      </div>

      {/* Login via Email */}
      <button
        type="button"
        onClick={onLoginViaEmail}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-[10px] border border-line bg-white text-[13px] font-medium text-ink transition hover:bg-soft"
      >
        <svg
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m3 7 9 6 9-6" />
        </svg>
        Masuk via email
      </button>

      {/* Register Link */}
      <p className="mt-4 text-center text-xs leading-5 text-ink">
        Belum memiliki akun?{" "}
        <button
          type="button"
          onClick={onSwitchToRegister}
          className="font-semibold text-brand-600 hover:underline"
        >
          Daftar
        </button>
      </p>

      <p className="mt-3 text-center text-[10px] leading-4 text-muted">
        Dengan login ke Dondu, kamu menyetujui kami terkait pengelolaan data,
        penggunaan platform, dan ketentuan layanan yang berlaku.
      </p>
    </div>
  );
}
