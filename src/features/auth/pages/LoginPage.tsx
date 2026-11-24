import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import AuthModal from "../components/AuthModal";
import { AuthDivider, GoogleAuthButton } from "@/features/auth/components/GoogleAuthButton";
import { login, redirectToGoogle } from "@/features/auth/api";
import { formatError } from "@/lib/api-client";
import { STORAGE_KEYS } from "@/lib/constants";

import "@/features/auth/styles/auth.css";

function EyeIcon({ visible }: { visible: boolean }) {
  return visible ? (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
      <path d="m3 3 18 18" />
    </svg>
  ) : (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const [showPassword, setShowPassword] = useState(false);
  const [isForgotOpen, setIsForgotOpen] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Pesan sukses (mis. setelah registrasi) dikirim lewat state dari /register.
  const notice = (location.state as { notice?: string } | null)?.notice ?? null;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);

    try {
      const response = await login({ email: email.trim(), password });

      localStorage.setItem(STORAGE_KEYS.token, response.data.token);
      localStorage.setItem(
        STORAGE_KEYS.user,
        JSON.stringify({
          id: response.data.id,
          username: response.data.username,
          name: response.data.name,
          email: response.data.email,
          role: response.data.role,
          is_fundraiser: response.data.is_fundraiser,
        }),
      );

      navigate("/", { replace: true });
    } catch (error) {
      setFormError(formatError(error));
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
            <div>
              <div className="text-[clamp(24px,1.67vw,32px)] font-extrabold leading-none tracking-tight text-white">
                DONDU
              </div>
              <p className="mt-0.5 text-[8px] font-medium text-white/80">
                Donasi Lebih Mudah, Kebaikan Lebih Luas
              </p>
            </div>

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

              <form onSubmit={handleSubmit} className="space-y-[clamp(14px,1.15vw,22px)]">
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

                {/* Email */}
                <div>
                  <label
                    htmlFor="login-email"
                    className="mb-[4px] block text-[clamp(12.5px,0.7vw,13px)] font-medium text-[#222]"
                  >
                    Email
                  </label>

                  <input
                    id="login-email"
                    type="email"
                    placeholder="xxxx@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="h-[clamp(38px,2.3vw,44px)] w-full rounded-[10px] border border-[#bdbdbd] px-[clamp(12px,0.95vw,18px)] text-[clamp(12.5px,0.7vw,13px)] text-[#222] outline-none transition placeholder:text-[#b8b8b8] focus:border-[#06865d] focus:ring-2 focus:ring-[#06865d]/10"
                  />
                </div>

                {/* Password */}
                <div>
                  <label
                    htmlFor="login-password"
                    className="mb-[4px] block text-[clamp(12.5px,0.7vw,13px)] font-medium text-[#222]"
                  >
                    Password
                  </label>

                  <div className="relative">
                    <input
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Masukkan Password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="h-[clamp(38px,2.3vw,44px)] w-full rounded-[10px] border border-[#bdbdbd] px-[clamp(12px,0.95vw,18px)] pr-12 text-[clamp(12.5px,0.7vw,13px)] text-[#222] outline-none transition placeholder:text-[#b8b8b8] focus:border-[#06865d] focus:ring-2 focus:ring-[#06865d]/10"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={
                        showPassword
                          ? "Sembunyikan password"
                          : "Tampilkan password"
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-[#888] transition hover:text-[#06865d]"
                    >
                      <EyeIcon visible={showPassword} />
                    </button>
                  </div>
                </div>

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
      <AuthModal isOpen={isForgotOpen} onClose={() => setIsForgotOpen(false)} />
    </main>
  );
}
