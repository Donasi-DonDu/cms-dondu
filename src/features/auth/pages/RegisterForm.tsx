import type { FormEvent } from "react";
import { AuthInput } from "@/features/auth/components/AuthInput";

interface RegisterFormProps {
  onSubmit?: (data: {
    fullName: string;
    username: string;
    email: string;
  }) => void;
  onSwitchToLogin?: () => void;
}

export default function RegisterForm({
  onSubmit,
  onSwitchToLogin,
}: RegisterFormProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    onSubmit?.({
      fullName: String(formData.get("fullName") ?? "").trim(),
      username: String(formData.get("username") ?? "").trim(),
      email: String(formData.get("email") ?? "").trim(),
    });
  };

  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-5">
        <h2 className="text-[26px] font-semibold leading-8 text-brand-600">
          Belum Punya Akun?
        </h2>

        <div className="mt-2.5 text-sm leading-[22px] text-ink">
          <p className="font-semibold">
            Mulai langkah pertamamu untuk berbagi.
          </p>
          <p className="mt-1 text-muted">
            Daftar di Dondu dan dapatkan akses untuk menemukan campaign,
            memberikan donasi uang maupun barang, serta memantau riwayat
            donasimu.
          </p>
        </div>
      </div>

      {/* Register Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <AuthInput
          label="Nama Lengkap"
          name="fullName"
          type="text"
          autoComplete="name"
          placeholder="Masukkan nama lengkap"
          required
        />

        <AuthInput
          label="Username"
          name="username"
          type="text"
          autoComplete="username"
          placeholder="Pilih username"
          required
        />

        <AuthInput
          label="Alamat Email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="nama@email.com"
          required
        />

        {/* Submit Button */}
        <button
          type="submit"
          className="mt-4 h-11 w-full rounded-[10px] bg-brand-600 text-sm font-semibold text-white transition hover:bg-brand-700"
        >
          Konfirmasi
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
        Dengan mendaftar di Dondu, kamu menyetujui kebijakan privasi dan
        ketentuan layanan yang berlaku.
      </p>
    </div>
  );
}
