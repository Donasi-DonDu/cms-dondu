import { useState } from "react";
import { Link } from "react-router-dom";

import AuthModal from "../components/AuthModal";

import heroImage from "../../../assets/hero.png";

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
  const [showPassword, setShowPassword] = useState(false);
  const [isForgotOpen, setIsForgotOpen] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Integrasi login API dilakukan pada tahap berikutnya.
    console.log({ email, password });
  };

  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-[#087f5b]">
      {/* Background */}
      <div
        className="fixed inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${heroImage})` }}
      />

      {/* Green overlay */}
      <div className="fixed inset-0 bg-gradient-to-r from-[#00875f]/90 via-[#168f72]/65 to-[#d4d9c5]/45" />

      {/* Decorative circles */}
      <div className="pointer-events-none fixed -left-40 top-[17%] h-[500px] w-[500px] rounded-full bg-[#20a984]/25" />
      <div className="pointer-events-none fixed -left-20 bottom-[10%] h-[280px] w-[280px] rounded-full bg-white/10" />

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-[1680px] flex-col justify-center px-6 py-10 sm:px-10 lg:px-[6.55%]">
        <div className="grid flex-1 items-center gap-12 lg:grid-cols-[1fr_560px] lg:gap-16">
          {/* Left content */}
          <section className="flex flex-col justify-between self-stretch py-5 lg:py-10">
            {/* Logo */}
            <div>
              <div className="text-[32px] font-extrabold leading-none tracking-tight text-white">
                DONDU
              </div>
              <p className="mt-0.5 text-[7px] font-medium text-white/90">
                Donasi Lebih Mudah, Kebaikan Lebih Luas
              </p>
            </div>

            {/* Hero text */}
            <div className="my-12 max-w-[650px]">
              <h1 className="text-4xl font-bold leading-[1.2] tracking-tight text-white sm:text-5xl lg:text-[48px]">
                Selamat Datang
                <br />
                Kembali!
              </h1>

              <p className="mt-6 max-w-[650px] text-lg leading-[1.8] text-white sm:text-xl lg:text-[24px]">
                Masuk ke akun Dondu dan lanjutkan langkah baikmu. Temukan
                campaign, berikan bantuan, dan pantau perjalanan donasimu.
              </p>
            </div>

            {/* Bottom text */}
            <p className="ml-1 text-sm font-semibold text-white">
              Platform donasi uang &amp; barang
            </p>
          </section>

          {/* Login card */}
          <section className="flex w-full items-center justify-center">
            <div className="w-full rounded-[22px] bg-white px-7 py-10 shadow-xl sm:px-11 sm:py-12 lg:px-[44px] lg:py-[54px]">
              <div className="mb-5">
                <h2 className="text-[28px] font-semibold leading-tight text-[#00875e]">
                  Masuk ke Dondu
                </h2>

                <p className="mt-3 text-sm leading-6 text-[#171717]">
                  Akses kembali akunmu untuk melanjutkan aktivitas donasi dan
                  memantau bantuanmu
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-[15px]">
                {/* Email */}
                <div>
                  <label
                    htmlFor="login-email"
                    className="mb-1.5 block text-[13px] font-medium text-[#222]"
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
                    className="h-[40px] w-full rounded-[10px] border border-[#bdbdbd] px-[18px] text-[13px] text-[#222] outline-none transition placeholder:text-[#b8b8b8] focus:border-[#00875e] focus:ring-2 focus:ring-[#00875e]/10"
                  />
                </div>

                {/* Password */}
                <div>
                  <label
                    htmlFor="login-password"
                    className="mb-1.5 block text-[13px] font-medium text-[#222]"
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
                      className="h-[40px] w-full rounded-[10px] border border-[#bdbdbd] px-[18px] pr-12 text-[13px] text-[#222] outline-none transition placeholder:text-[#b8b8b8] focus:border-[#00875e] focus:ring-2 focus:ring-[#00875e]/10"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={
                        showPassword
                          ? "Sembunyikan password"
                          : "Tampilkan password"
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-[#888] transition hover:text-[#00875e]"
                    >
                      <EyeIcon visible={showPassword} />
                    </button>
                  </div>
                </div>

                {/* Forgot password */}
                <div className="-mt-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setIsForgotOpen(true)}
                    className="text-[12px] font-medium text-[#00875e] hover:underline"
                  >
                    Lupa Password ?
                  </button>
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  className="mt-1 h-[40px] w-full rounded-[9px] bg-[#00875e] text-[13px] font-semibold text-white transition hover:bg-[#00734f] active:scale-[0.99]"
                >
                  Konfirmasi
                </button>
              </form>

              {/* Register link */}
              <div className="mt-4 flex items-center justify-center gap-2 text-[12px]">
                <span className="text-[#222]">Belum Memiliki akun?</span>

                <Link
                  to="/register"
                  className="font-semibold text-[#00875e] hover:underline"
                >
                  Daftar
                </Link>
              </div>

              {/* Footer */}
              <p className="mt-2 text-center text-[10px] leading-[14px] text-[#999]">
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
