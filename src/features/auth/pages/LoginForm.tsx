import { useState } from "react";

interface LoginFormProps {
  onSubmit?: (data: { username: string; password: string }) => void;
  onSwitchToRegister?: () => void;
  onSwitchToForgotPassword?: () => void;
  onLoginViaEmail?: () => void;
}

interface PasswordFieldProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
}

function PasswordField({ id, value, onChange }: PasswordFieldProps) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="relative">
      <input
        id={id}
        type={isVisible ? "text" : "password"}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete="current-password"
        required
        className="h-10 w-full rounded-[10px] border border-[#BDBDBD] bg-white px-3 pr-11 text-sm text-[#171717] outline-none transition focus:border-[#008F63]"
      />

      <button
        type="button"
        onClick={() => setIsVisible((previous) => !previous)}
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
            <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
            <circle cx="12" cy="12" r="3" />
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
            <path d="M3 3l18 18" />
            <path d="M10.6 10.6a2 2 0 002.8 2.8" />
            <path d="M9.9 5.2A11 11 0 0112 5c5 0 9 7 9 7a15 15 0 01-3.2 3.8" />
            <path d="M6.6 6.6C4.2 8.2 3 12 3 12s4 7 9 7a10 10 0 004-.9" />
          </svg>
        )}
      </button>
    </div>
  );
}

export default function LoginForm({
  onSubmit,
  onSwitchToRegister,
  onSwitchToForgotPassword,
  onLoginViaEmail,
}: LoginFormProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    onSubmit?.({
      username: username.trim(),
      password,
    });
  };

  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-5">
        <h2 className="text-[28px] font-semibold leading-[34px] text-[#008F63]">
          Selamat Datang Kembali!
        </h2>

        <p className="mt-2 text-sm leading-[22px] text-[#171717]">
          Masuk ke akunmu dan lanjutkan perjalanan untuk menyalurkan kebaikan
          melalui Dondu.
        </p>
      </div>

      {/* Login Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Username */}
        <div>
          <label
            htmlFor="login-username"
            className="mb-1.5 block text-[10px] font-medium uppercase leading-4 text-[#858585]"
          >
            Username
          </label>

          <input
            id="login-username"
            type="text"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            autoComplete="username"
            required
            className="h-10 w-full rounded-[10px] border border-[#BDBDBD] bg-white px-3 text-sm text-[#171717] outline-none transition focus:border-[#008F63]"
          />
        </div>

        {/* Password */}
        <div>
          <label
            htmlFor="login-password"
            className="mb-1.5 block text-[10px] font-medium uppercase leading-4 text-[#858585]"
          >
            Password
          </label>

          <PasswordField
            id="login-password"
            value={password}
            onChange={setPassword}
          />

          <div className="mt-2 flex justify-end">
            <button
              type="button"
              onClick={onSwitchToForgotPassword}
              className="text-[11px] font-medium text-[#0066CC] hover:underline"
            >
              Lupa Password?
            </button>
          </div>
        </div>

        {/* Login Button */}
        <button
          type="submit"
          className="h-10 w-full rounded-[9px] bg-[#008F63] text-sm font-semibold text-white transition-colors hover:bg-[#007A54]"
        >
          Masuk
        </button>
      </form>

      {/* Divider */}
      <div className="my-3 flex items-center gap-8">
        <div className="h-px flex-1 bg-[#333333]" />

        <span className="shrink-0 text-[9px] font-medium text-[#858585]">
          ATAU MASUK DENGAN
        </span>

        <div className="h-px flex-1 bg-[#333333]" />
      </div>

      {/* Login via Email */}
      <button
        type="button"
        onClick={onLoginViaEmail}
        className="flex h-10 w-full items-center justify-center gap-2 rounded-[9px] border border-[#BDBDBD] bg-white text-[13px] font-medium text-[#171717] transition-colors hover:bg-gray-50"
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
      <p className="mt-3 text-center text-xs leading-5 text-[#171717]">
        Belum Memiliki akun?
        <button
          type="button"
          onClick={onSwitchToRegister}
          className="ml-1 font-semibold text-[#0066CC] hover:underline"
        >
          Daftar
        </button>
      </p>

      {/* Disclaimer */}
      <p className="mt-3 px-1 text-center text-[10px] leading-[14px] text-[#999999]">
        Dengan login ke Dondu, kamu menyetujui kebijakan kami terkait
        pengelolaan data, penggunaan platform, dan ketentuan layanan yang
        berlaku.
      </p>
    </div>
  );
}
