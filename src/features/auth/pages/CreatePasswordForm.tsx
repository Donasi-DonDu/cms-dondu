import { useState } from "react";

interface CreatePasswordFormProps {
  onSubmit?: (data: { password: string; confirmPassword: string }) => void;
  onSwitchToLogin?: () => void;
}

interface PasswordInputProps {
  id: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
}

function PasswordInput({
  id,
  name,
  value,
  onChange,
  autoComplete,
}: PasswordInputProps) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-[11px] font-normal uppercase leading-4 text-[#858585]"
      >
        {name}
      </label>

      <div className="relative">
        <input
          id={id}
          type={isVisible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoComplete={autoComplete}
          required
          className="h-10 w-full rounded-[9px] border border-[#BDBDBD] bg-white px-3 pr-11 text-sm text-[#171717] outline-none transition focus:border-[#008F63]"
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
    </div>
  );
}

export default function CreatePasswordForm({
  onSubmit,
  onSwitchToLogin,
}: CreatePasswordFormProps) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = () => {
    if (password !== confirmPassword) {
      setError("Password dan ulangi password tidak cocok.");
      return;
    }

    setError("");

    onSubmit?.({
      password,
      confirmPassword,
    });
  };

  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-5">
        <h2 className="text-[28px] font-semibold leading-[34px] text-[#008F63]">
          Buat Password
        </h2>

        <div className="mt-2 text-sm leading-[22px] text-[#171717]">
          <p className="font-bold">Sudah hampir selesai!</p>

          <p>
            Buat password yang aman untuk melindungi akun Dondu dan menjaga
            keamanan aktivitas donasimu.
          </p>
        </div>
      </div>

      {/* Password Form */}
      <form
        onSubmit={(event) => {
          event.preventDefault();
          handleSubmit();
        }}
      >
        <div className="space-y-4">
          <PasswordInput
            id="create-password"
            name="Password Baru"
            value={password}
            onChange={(value) => {
              setPassword(value);
              setError("");
            }}
            autoComplete="new-password"
          />

          <PasswordInput
            id="confirm-password"
            name="Ulangi Password"
            value={confirmPassword}
            onChange={(value) => {
              setConfirmPassword(value);
              setError("");
            }}
            autoComplete="new-password"
          />
        </div>

        {/* Validation Message */}
        {error && (
          <p className="mt-2 text-xs text-red-500" role="alert">
            {error}
          </p>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          className="mt-9 h-10 w-full rounded-[9px] bg-[#008F63] text-[13px] font-semibold text-white transition-colors hover:bg-[#007A54]"
        >
          Konfirmasi
        </button>
      </form>

      {/* Login Link */}
      <p className="mt-4 text-center text-[13px] leading-5 text-[#171717]">
        Sudah Memiliki akun?
        <button
          type="button"
          onClick={onSwitchToLogin}
          className="ml-1 font-semibold text-[#008F63]"
        >
          Masuk
        </button>
      </p>

      {/* Disclaimer */}
      <p className="mt-4 px-1 text-center text-[10px] leading-[14px] text-[#999999]">
        Dengan membuat password di Dondu, kamu setuju untuk menjaga kerahasiaan
        akun dan mematuhi kebijakan keamanan yang berlaku.
      </p>
    </div>
  );
}
