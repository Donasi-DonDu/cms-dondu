import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";

import TermsModal from "@/features/auth/components/modals/TermsModal";
import PrivacyPolicyModal from "@/features/auth/components/modals/PrivacyPolicyModal";
import { register } from "@/features/auth/api";
import { formatError } from "@/lib/api-client";

import "@/features/auth/styles/auth.css";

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
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();

  const openDocument = (type: Exclude<DocumentType, null>) => {
    setDocumentType(type);

    if (type === "terms") setOpenedTerms(true);
  };

  const handleAcceptDocument = () => {
    setAcceptedTerms(true);
    setOpenedTerms(true);
    setDocumentType(null);
    setError("");
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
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

    setSubmitting(true);

    try {
      await register({
        name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
        password_confirmation: confirmPassword,
        terms: true,
      });

      navigate("/login", {
        state: { notice: "Registrasi berhasil. Silakan masuk." },
        replace: true,
      });
    } catch (err) {
      setError(formatError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "h-[clamp(34px,4.6vh,44px)] w-full rounded-[10px] border border-[#bdbdbd] bg-white px-[clamp(12px,1vw,19px)] text-[clamp(12.5px,0.7vw,13px)] text-[#222] outline-none transition placeholder:text-[#b8b8b8] focus:border-[#06865d] focus:ring-2 focus:ring-[#06865d]/10";

  const labelClass =
    "mb-[4px] block text-[clamp(12px,0.7vw,13px)] font-normal text-[#222]";

  return (
    <main className="auth-page auth-page--hero">
      {/* MAIN CONTAINER */}
      <div className="relative z-10 mx-auto flex min-h-full w-full max-w-[1920px] items-center px-[clamp(18px,4vw,40px)] py-[clamp(20px,4vw,32px)] lg:px-[6.6%]">
        <div className="grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(340px,33.4vw)] lg:gap-[70px]">
          {/* LEFT SIDE */}
          <section className="flex flex-col justify-between gap-[clamp(18px,3vw,48px)] py-[clamp(8px,2vw,20px)] lg:max-h-[min(760px,84vh)] lg:self-center">
            {/* LOGO */}
            <div>
              <h1 className="text-[clamp(24px,1.77vw,34px)] font-extrabold leading-none tracking-tight text-white">
                DONDU
              </h1>

              <p className="mt-[2px] text-[8px] font-medium text-white/80">
                Donasi Lebih Mudah, Kebaikan Lebih Luas
              </p>
            </div>

            {/* HERO CONTENT */}
            <div className="max-w-[720px]">
              <h2 className="text-[clamp(28px,2.5vw,48px)] font-bold leading-[1.18] tracking-[-1px] text-white">
                Mulai Menjadi Bagian Dari
                <br />
                Kebaikan
              </h2>

              <p className="mt-[clamp(12px,1.15vw,22px)] max-w-[34em] text-[clamp(15px,1.25vw,24px)] leading-[1.6] text-white/85">
                Buat akun Dondu untuk menemukan campaign, memberikan donasi uang
                maupun barang, dan memantau donasi yang telah kamu berikan.
              </p>
            </div>

            {/* BOTTOM TEXT */}
            <p className="ml-[2px] text-[14px] font-semibold text-white/90">
              Platform donasi uang &amp; barang
            </p>
          </section>

          {/* RIGHT SIDE - REGISTER CARD */}
          <section className="flex w-full items-center justify-center">
            <div className="w-full max-w-[642px] rounded-[22px] border border-[#e9edeb] bg-white px-[clamp(20px,2.1vw,40px)] py-[clamp(16px,3.2vh,54px)] shadow-[0_18px_50px_-32px_rgba(16,24,21,0.18)]">
              {/* CARD HEADING */}
              <div className="mb-[clamp(10px,1.6vh,24px)]">
                <h2 className="text-[clamp(20px,1.46vw,28px)] font-semibold leading-tight tracking-[-0.5px] text-[#06865d]">
                  Belum Punya Akun?
                </h2>

                <p className="mt-[clamp(6px,0.65vw,12px)] text-[clamp(13px,0.78vw,15px)] leading-[1.65] text-[#171717]">
                  Daftar untuk mulai menemukan dan menyalurkan bantuan melalui
                  Dondu
                </p>
              </div>

              {/* REGISTER FORM */}
              <form onSubmit={handleSubmit} className="space-y-[clamp(7px,1.7vh,18px)]">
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
                      className="absolute right-[17px] top-1/2 -translate-y-1/2 text-[#888] hover:text-[#06865d]"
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
                      className="absolute right-[17px] top-1/2 -translate-y-1/2 text-[#888] hover:text-[#06865d]"
                      aria-label="Tampilkan atau sembunyikan konfirmasi password"
                    >
                      <EyeIcon visible={showConfirmPassword} />
                    </button>
                  </div>
                </div>

                {/* TERMS AND PRIVACY */}
                <div className="pt-[2px]">
                  <p className="text-[clamp(11px,0.63vw,12px)] leading-[1.45] text-[#999]">
                    Dengan mendaftar, kamu menyetujui{" "}
                    <button
                      type="button"
                      onClick={() => openDocument("terms")}
                      className="font-semibold underline underline-offset-2 hover:text-[#06865d]"
                    >
                      Syarat &amp; Ketentuan
                    </button>{" "}
                    dan{" "}
                    <button
                      type="button"
                      onClick={() => openDocument("privacy")}
                      className="font-semibold underline underline-offset-2 hover:text-[#06865d]"
                    >
                      Kebijakan Privasi
                    </button>{" "}
                    Dondu
                  </p>

                  <label className="mt-[clamp(4px,0.7vh,9px)] flex cursor-pointer items-start gap-[8px]">
                    <input
                      type="checkbox"
                      checked={acceptedTerms}
                      onChange={(e) => setAcceptedTerms(e.target.checked)}
                      className="mt-[2px] h-[14px] w-[14px] shrink-0 accent-[#06865d]"
                    />

                    <span className="text-[clamp(11px,0.63vw,12px)] leading-[1.45] text-[#999]">
                      Saya telah membaca dan menyetujui Syarat & Ketentuan
                      Dondu.
                    </span>
                  </label>

                  <p className="mt-[clamp(4px,0.7vh,9px)] text-[clamp(11px,0.63vw,12px)] leading-[1.4] text-[#999]">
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
                  disabled={submitting}
                  className="h-[clamp(36px,4.4vh,45px)] w-full rounded-[9px] bg-[#06865d] text-[clamp(12.5px,0.7vw,13px)] font-semibold text-white transition duration-200 hover:bg-[#05724f] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? "Mendaftar..." : "Konfirmasi"}
                </button>
              </form>

              {/* LOGIN LINK */}
              <div className="mt-[clamp(10px,1.9vh,22px)] flex items-center justify-center gap-[8px] text-[clamp(11.5px,0.63vw,12px)]">
                <span className="text-[#171717]">Sudah Memiliki akun?</span>

                <Link
                  to="/login"
                  viewTransition
                  className="font-semibold text-[#06865d] hover:underline"
                >
                  Masuk
                </Link>
              </div>

              {/* FOOTER */}
              <p className="mt-[clamp(6px,1.2vh,14px)] text-center text-[clamp(10.5px,0.58vw,11px)] leading-[1.4] text-[#999]">
                Dengan mendaftar di Dondu, kamu menyetujui kebijakan privasi dan
                ketentuan layanan yang berlaku.
              </p>
            </div>
          </section>
        </div>
      </div>

      {/* DOCUMENT MODALS */}
      <TermsModal
        isOpen={documentType === "terms"}
        onClose={() => setDocumentType(null)}
        onAccept={handleAcceptDocument}
      />

      <PrivacyPolicyModal
        isOpen={documentType === "privacy"}
        onClose={() => setDocumentType(null)}
        onAccept={handleAcceptDocument}
      />
    </main>
  );
}
