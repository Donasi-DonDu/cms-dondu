import { useEffect, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import AuthModal from "@/features/auth/components/AuthModal";
import { AuthInput } from "@/features/auth/components/AuthInput";
import {
  AuthDivider,
  GoogleAuthButton,
} from "@/features/auth/components/GoogleAuthButton";
import { login, redirectToGoogle } from "@/features/auth/api";
import {
  formatAuthError,
  hasFieldErrors,
  validateLoginForm,
  type FieldErrors,
} from "@/features/auth/validation";
import { getApiFieldErrors } from "@/shared/lib/api-client";
import {
  getStoredAuthUser,
  persistAuthSession,
} from "@/shared/lib/auth";
import { STORAGE_KEYS } from "@/shared/constants/storage";

import "@/features/auth/styles/auth.css";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const [isForgotOpen, setIsForgotOpen] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<
    FieldErrors<"email" | "password">
  >({});
  const [formError, setFormError] = useState<string | null>(null);
  const [modalNotice, setModalNotice] = useState<string | null>(null);

  // Pesan sukses (mis. setelah registrasi) atau rute asal dikirim lewat state.
  // AdminGate mengirim rute asal /admin/... supaya pengguna kembali ke sana
  // setelah berhasil masuk.
  const locationState = location.state as {
    notice?: string;
    from?: string;
  } | null;
  const notice = modalNotice ?? locationState?.notice ?? null;
  const requestedFrom =
    locationState?.from &&
    locationState.from.startsWith("/") &&
    !locationState.from.startsWith("//")
      ? locationState.from
      : null;

  // Pengguna yang sudah masuk tidak perlu melihat form login lagi: langsung
  // dilanjutkan ke rute asal, atau ke dashboard Admin / beranda sesuai peran.
  useEffect(() => {
    const token = localStorage.getItem(STORAGE_KEYS.token);
    const user = getStoredAuthUser();
    if (!token || !user) return;

    const isAdmin = user.role === "admin";
    const wantsAdmin =
      requestedFrom === "/admin" ||
      (requestedFrom?.startsWith("/admin/") ?? false);

    // Akun non-admin tidak dikirim balik ke /admin agar tidak berputar dengan
    // AdminGate; ia tetap di halaman login dengan pesan penolakan.
    if (wantsAdmin && !isAdmin) return;

    navigate(requestedFrom ?? (isAdmin ? "/admin" : "/"), { replace: true });
  }, [navigate, requestedFrom]);

  const clearFieldError = (field: "email" | "password") => {
    setFormError(null);
    setFieldErrors((prev) =>
      prev[field] ? { ...prev, [field]: undefined } : prev,
    );
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);
    setModalNotice(null);

    const validationErrors = validateLoginForm({ email, password });
    if (hasFieldErrors(validationErrors)) {
      setFieldErrors(validationErrors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const response = await login({ email: email.trim(), password });

      persistAuthSession(
        response.data.token,
        {
          id: response.data.id,
          username: response.data.username,
          name: response.data.name,
          email: response.data.email,
          role: response.data.role,
          is_fundraiser: response.data.is_fundraiser,
        },
        {
          expires_at: response.data.expires_at,
          refresh_token: response.data.refresh_token,
          refresh_expires_at: response.data.refresh_expires_at,
        },
      );

      // Tanpa rute asal, akun admin langsung ke dashboard Admin dan
      // pengguna biasa ke beranda.
      const target =
        requestedFrom ?? (response.data.role === "admin" ? "/admin" : "/");
      navigate(target, { replace: true });
    } catch (error) {
      const apiFields = getApiFieldErrors(error);
      const nextFieldErrors: FieldErrors<"email" | "password"> = {
        email: apiFields.email,
        password: apiFields.password,
      };

      if (hasFieldErrors(nextFieldErrors)) {
        setFieldErrors(nextFieldErrors);
      } else {
        setFormError(formatAuthError(error, "login"));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = () => {
    redirectToGoogle();
  };

  return (
    <main className="auth-page auth-page--hero">
      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-[1920px] flex-col justify-center px-[clamp(18px,4vw,40px)] py-[clamp(24px,4vw,40px)] lg:px-[6.55%]">
        <div className="grid flex-1 items-center gap-12 lg:grid-cols-[1fr_minmax(340px,33.75vw)] lg:gap-[clamp(32px,4vw,64px)]">
          {/* Left content */}
          <section className="flex flex-col justify-between self-stretch py-5 lg:py-10">
            {/* Logo */}
            <img
              src="/images/dondu-logo-white.png"
              alt="DonDu — Donasi Lebih Mudah, Kebaikan Lebih Luas"
              className="h-auto w-[clamp(220px,22vw,300px)] max-w-full object-contain"
            />

            {/* Hero text */}
            <div className="my-12 max-w-[650px]">
              <h1 className="text-[clamp(28px,2.5vw,48px)] font-bold leading-[1.15] tracking-tight text-white">
                Selamat Datang
                <br />
                Kembali!
              </h1>

              <p className="mt-[clamp(14px,1.25vw,24px)] max-w-[34em] text-[clamp(15px,1.25vw,24px)] leading-[1.6] text-white/85">
                Masuk ke akun Dondu dan lanjutkan langkah baikmu. Temukan
                campaign, berikan bantuan, dan pantau perjalanan donasimu.
              </p>
            </div>

            {/* Bottom text */}
            <p className="ml-1 text-sm font-semibold text-white/90">
              Platform donasi uang &amp; barang
            </p>
          </section>

          {/* Login card */}
          <section className="flex w-full items-center justify-center">
            <div className="w-full max-w-[648px] rounded-[22px] border border-[#e9edeb] bg-white px-[clamp(22px,2.3vw,44px)] py-[clamp(26px,3.2vw,62px)] shadow-[0_18px_50px_-32px_rgba(16,24,21,0.18)]">
              <div className="mb-[clamp(16px,1.5vw,28px)]">
                <h2 className="text-[clamp(21px,1.46vw,28px)] font-semibold leading-[1.2] text-[#06865d]">
                  Masuk ke Dondu
                </h2>

                <p className="mt-[clamp(8px,0.75vw,14px)] text-[clamp(13.5px,0.78vw,15px)] leading-[1.7] text-[#171717]">
                  Akses kembali akunmu untuk melanjutkan aktivitas donasi dan
                  memantau bantuanmu
                </p>
              </div>

              <form
                onSubmit={handleSubmit}
                noValidate
                className="space-y-[clamp(14px,1.15vw,22px)]"
              >
                {notice ? (
                  <div
                    role="status"
                    className="rounded-[10px] border border-[#06865d]/30 bg-[#06865d]/10 px-3.5 py-2.5 text-[13px] leading-5 text-[#05724f]"
                  >
                    {notice}
                  </div>
                ) : null}

                {formError ? (
                  <div
                    role="alert"
                    className="rounded-[10px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] leading-5 text-red-600"
                  >
                    {formError}
                  </div>
                ) : null}

                <AuthInput
                  id="login-email"
                  label="Email"
                  type="email"
                  autoComplete="email"
                  placeholder="xxxx@gmail.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearFieldError("email");
                  }}
                  error={fieldErrors.email}
                  required
                />

                <AuthInput
                  id="login-password"
                  label="Password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="Masukkan Password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    clearFieldError("password");
                  }}
                  error={fieldErrors.password}
                  required
                />

                {/* Forgot password */}
                <div className="-mt-[6px] flex justify-end">
                  <button
                    type="button"
                    onClick={() => setIsForgotOpen(true)}
                    className="text-[12px] font-medium text-[#06865d] hover:underline"
                  >
                    Lupa Password ?
                  </button>
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="h-[clamp(40px,2.35vw,45px)] w-full rounded-[9px] bg-[#06865d] text-[clamp(12.5px,0.7vw,13px)] font-semibold text-white transition hover:bg-[#05724f] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? "Memproses..." : "Konfirmasi"}
                </button>
              </form>

              {/* Divider ATAU */}
              <AuthDivider />

              {/* Masuk dengan Google */}
              <GoogleAuthButton onClick={handleGoogleLogin} />

              {/* Register link */}
              <div className="mt-[clamp(14px,1.8vh,22px)] flex items-center justify-center gap-2 text-[12px]">
                <span className="text-[#222]">Belum Memiliki akun?</span>

                <Link
                  to="/register"
                  viewTransition
                  className="font-semibold text-[#06865d] hover:underline"
                >
                  Daftar
                </Link>
              </div>

              {/* Footer */}
              <p className="mt-[16px] text-center text-[11px] leading-[15px] text-[#999]">
                Dengan mendaftar di Dondu, kamu menyetujui kebijakan privasi dan
                ketentuan layanan yang berlaku.
              </p>
            </div>
          </section>
        </div>
      </div>

      {/* Forgot password modal */}
      <AuthModal
        isOpen={isForgotOpen}
        onClose={() => setIsForgotOpen(false)}
        onSuccess={(message) => setModalNotice(message)}
      />
    </main>
  );
}
