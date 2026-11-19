import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";

import heroImage from "../../../assets/hero.png";

type DocumentType = "terms" | "privacy" | null;

function EyeIcon({ visible }: { visible: boolean }) {
  return visible ? (
    <svg
      width="20"
      height="20"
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
      width="20"
      height="20"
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

interface DocumentModalProps {
  type: Exclude<DocumentType, null>;
  onClose: () => void;
}

function DocumentModal({ type, onClose }: DocumentModalProps) {
  const isTerms = type === "terms";

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 px-4 py-6 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-[650px] max-h-[85vh] overflow-y-auto rounded-[20px] bg-white p-7 shadow-2xl sm:p-10"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-[#00875e]">
            {isTerms ? "Syarat & Ketentuan" : "Kebijakan Privasi"}
          </h2>

          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full text-2xl text-gray-500 hover:bg-gray-100"
            aria-label="Tutup"
          >
            &times;
          </button>
        </div>

        <div className="mt-6 border-t border-gray-100 pt-6">
          <p className="text-sm leading-7 text-gray-600">
            {isTerms
              ? "Konten Syarat & Ketentuan Dondu akan ditampilkan di sini."
              : "Konten Kebijakan Privasi Dondu akan ditampilkan di sini."}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-8 h-11 w-full rounded-lg bg-[#00875e] text-sm font-semibold text-white hover:bg-[#00734f]"
        >
          Tutup
        </button>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [documentType, setDocumentType] = useState<DocumentType>(null);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [openedTerms, setOpenedTerms] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!openedTerms) {
      setError("Silakan buka dan baca Syarat & Ketentuan terlebih dahulu.");
      return;
    }

    if (!acceptedTerms) {
      setError("Silakan setujui Syarat & Ketentuan Dondu.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Password dan konfirmasi password tidak sama.");
      return;
    }

    console.log({
      fullName,
      email,
      phone,
      password,
    });

    // Integrasi API register dilakukan berikutnya.
  };

  const inputClass =
    "h-[46px] w-full rounded-[10px] border border-[#bdbdbd] bg-white px-[19px] text-[13px] text-[#222] outline-none transition placeholder:text-[#b8b8b8] focus:border-[#00875e] focus:ring-2 focus:ring-[#00875e]/10";

  const labelClass = "mb-[5px] block text-[13px] font-normal text-[#222]";

  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-[#07865f]">
      {/* BACKGROUND IMAGE */}
      <div
        className="fixed inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `url(${heroImage})`,
        }}
      />

      {/* GREEN OVERLAY */}
      <div className="fixed inset-0 bg-gradient-to-r from-[#00875f]/90 via-[#168f72]/65 to-[#d4d9c5]/45" />

      {/* DECORATIVE CIRCLES */}
      <div className="pointer-events-none fixed -left-[180px] top-[15%] h-[570px] w-[570px] rounded-full bg-[#21a985]/25" />

      <div className="pointer-events-none fixed -left-[80px] bottom-[10%] h-[280px] w-[280px] rounded-full bg-white/10" />

      {/* MAIN CONTAINER */}
      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-[1920px] items-center px-6 py-8 sm:px-10 lg:px-[6.6%]">
        <div className="grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,1fr)_642px] lg:gap-[70px]">
          {/* LEFT SIDE */}
          <section className="flex min-h-[800px] flex-col justify-between py-5 lg:min-h-[850px] lg:py-5">
            {/* LOGO */}
            <div>
              <h1 className="text-[34px] font-extrabold leading-none tracking-tight text-white">
                DONDU
              </h1>

              <p className="mt-[2px] text-[7px] font-medium text-white/90">
                Donasi Lebih Mudah, Kebaikan Lebih Luas
              </p>
            </div>

            {/* HERO CONTENT */}
            <div className="my-10 max-w-[720px]">
              <h2 className="text-[38px] font-bold leading-[1.22] tracking-[-1px] text-white sm:text-[46px] lg:text-[48px]">
                Mulai Menjadi Bagian Dari
                <br />
                Kebaikan
              </h2>

              <p className="mt-[22px] max-w-[650px] text-[20px] leading-[1.75] text-white sm:text-[22px] lg:text-[24px]">
                Buat akun Dondu untuk menemukan campaign, memberikan donasi uang
                maupun barang, dan memantau donasi yang telah kamu berikan.
              </p>
            </div>

            {/* BOTTOM TEXT */}
            <p className="ml-[2px] text-[14px] font-semibold text-white">
              Platform donasi uang &amp; barang
            </p>
          </section>

          {/* RIGHT SIDE - REGISTER CARD */}
          <section className="flex w-full items-center justify-center">
            <div className="w-full rounded-[22px] bg-white px-7 py-9 shadow-[0_15px_50px_rgba(0,0,0,0.10)] sm:px-10 sm:py-10 lg:px-[44px] lg:py-[54px]">
              {/* CARD HEADING */}
              <div className="mb-[23px]">
                <h2 className="text-[27px] font-semibold leading-tight tracking-[-0.5px] text-[#00875e] sm:text-[28px]">
                  Belum Punya Akun?
                </h2>

                <p className="mt-[13px] text-[14px] leading-[23px] text-[#171717]">
                  Daftar untuk mulai menemukan dan menyalurkan bantuan melalui
                  Dondu
                </p>
              </div>

              {/* REGISTER FORM */}
              <form onSubmit={handleSubmit} className="space-y-[14px]">
                {/* FULL NAME */}
                <div>
                  <label htmlFor="fullName" className={labelClass}>
                    Nama Lengkap
                  </label>

                  <input
                    id="fullName"
                    type="text"
                    placeholder="Masukkan Nama Lengkap"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className={inputClass}
                    required
                  />
                </div>

                {/* EMAIL */}
                <div>
                  <label htmlFor="email" className={labelClass}>
                    Email
                  </label>

                  <input
                    id="email"
                    type="email"
                    placeholder="xxxx@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={inputClass}
                    required
                  />
                </div>

                {/* PHONE */}
                <div>
                  <label htmlFor="phone" className={labelClass}>
                    Nomor Telepon
                  </label>

                  <input
                    id="phone"
                    type="tel"
                    placeholder="08xxxxxxxxxx"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className={inputClass}
                    required
                  />
                </div>

                {/* PASSWORD */}
                <div>
                  <label htmlFor="password" className={labelClass}>
                    Password
                  </label>

                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Buat password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className={`${inputClass} pr-12`}
                      required
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-[17px] top-1/2 -translate-y-1/2 text-[#888] hover:text-[#00875e]"
                      aria-label="Tampilkan atau sembunyikan password"
                    >
                      <EyeIcon visible={showPassword} />
                    </button>
                  </div>
                </div>

                {/* CONFIRM PASSWORD */}
                <div>
                  <label htmlFor="confirmPassword" className={labelClass}>
                    Konfirmasi Password
                  </label>

                  <div className="relative">
                    <input
                      id="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="Ulangi password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className={`${inputClass} pr-12`}
                      required
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      className="absolute right-[17px] top-1/2 -translate-y-1/2 text-[#888] hover:text-[#00875e]"
                      aria-label="Tampilkan atau sembunyikan konfirmasi password"
                    >
                      <EyeIcon visible={showConfirmPassword} />
                    </button>
                  </div>
                </div>

                {/* TERMS AND PRIVACY */}
                <div className="pt-[2px]">
                  <p className="text-[12px] leading-[17px] text-[#999]">
                    Dengan mendaftar, kamu menyetujui{" "}
                    <button
                      type="button"
                      onClick={() => setDocumentType("terms")}
                      className="font-semibold underline underline-offset-2 hover:text-[#00875e]"
                    >
                      Syarat &amp; Ketentuan
                    </button>{" "}
                    dan{" "}
                    <button
                      type="button"
                      onClick={() => setDocumentType("privacy")}
                      className="font-semibold underline underline-offset-2 hover:text-[#00875e]"
                    >
                      Kebijakan Privasi
                    </button>{" "}
                    Dondu
                  </p>

                  <label className="mt-[9px] flex cursor-pointer items-start gap-[10px]">
                    <input
                      type="checkbox"
                      checked={acceptedTerms}
                      onChange={(e) => setAcceptedTerms(e.target.checked)}
                      className="mt-[2px] h-[14px] w-[14px] shrink-0 accent-[#00875e]"
                    />

                    <span className="text-[12px] leading-[17px] text-[#999]">
                      Saya telah membaca dan menyetujui Syarat & Ketentuan
                      Dondu.
                    </span>
                  </label>

                  <p className="mt-[9px] text-[12px] leading-[17px] text-[#999]">
                    Buka Syarat &amp; Ketentuan terlebih dahulu untuk
                    melanjutkan.
                  </p>
                </div>

                {/* ERROR MESSAGE */}
                {error && (
                  <p
                    role="alert"
                    className="text-[12px] leading-5 text-red-500"
                  >
                    {error}
                  </p>
                )}

                {/* SUBMIT BUTTON */}
                <button
                  type="submit"
                  className="h-[40px] w-full rounded-[9px] bg-[#00875e] text-[13px] font-semibold text-white transition duration-200 hover:bg-[#00734f] active:scale-[0.99]"
                >
                  Konfirmasi
                </button>
              </form>

              {/* LOGIN LINK */}
              <div className="mt-[17px] flex items-center justify-center gap-[8px] text-[12px]">
                <span className="text-[#171717]">Sudah Memiliki akun?</span>

                <Link
                  to="/login"
                  className="font-semibold text-[#00875e] hover:underline"
                >
                  Masuk
                </Link>
              </div>

              {/* FOOTER */}
              <p className="mt-[9px] text-center text-[10px] leading-[14px] text-[#999]">
                Dengan mendaftar di Dondu, kamu menyetujui kebijakan privasi dan
                ketentuan layanan yang berlaku.
              </p>
            </div>
          </section>
        </div>
      </div>

      {/* DOCUMENT MODAL */}
      {documentType && (
        <DocumentModal
          type={documentType}
          onClose={() => setDocumentType(null)}
        />
      )}
    </main>
  );
}
