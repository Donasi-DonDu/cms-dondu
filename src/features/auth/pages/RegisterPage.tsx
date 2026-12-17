import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import RegisterEmailStep from "@/features/auth/components/register/RegisterEmailStep";
import RegisterOtpModal from "@/features/auth/components/register/RegisterOtpModal";
import RegisterProfileStep, {
  type RegisterProfileFormData,
} from "@/features/auth/components/register/RegisterProfileStep";
import {
  register,
  redirectToGoogle,
  resendRegisterOtp,
  sendRegisterOtp,
  verifyRegisterOtp,
} from "@/features/auth/api";
import { formatAuthError } from "@/features/auth/validation";
import { getApiFieldErrors } from "@/shared/lib/api-client";

import "@/features/auth/styles/auth.css";

type RegisterStep = "email" | "profile";

export default function RegisterPage() {
  const navigate = useNavigate();
  const location = useLocation();

  /**
   * Rute asal yang dibawa beranda saat pengguna datang dari halaman yang
   * sesinya berakhir; diteruskan ke `/login` setelah registrasi selesai.
   */
  const { from: rawFrom } = (location.state ?? {}) as { from?: unknown };
  const returnTo =
    typeof rawFrom === "string" &&
    rawFrom.startsWith("/") &&
    !rawFrom.startsWith("//")
      ? rawFrom
      : undefined;

  const [step, setStep] = useState<RegisterStep>("email");
  const [email, setEmail] = useState("");
  const [registrationToken, setRegistrationToken] = useState("");
  const [otpOpen, setOtpOpen] = useState(false);

  // Status loading
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [saving, setSaving] = useState(false);

  // Status pesan dan error
  const [emailError, setEmailError] = useState<string | null>(null);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [otpNotice, setOtpNotice] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileFieldErrors, setProfileFieldErrors] = useState<
    Record<string, string>
  >({});

  // 1. Kirim OTP ke email
  const handleSendOtp = async (value: string) => {
    setEmailError(null);
    setSending(true);

    try {
      await sendRegisterOtp(value);
      setEmail(value);
      setOtpNotice("Kode OTP telah dikirim ke email Anda.");
      setOtpOpen(true);
    } catch (err) {
      setEmailError(formatAuthError(err, "register-email"));
    } finally {
      setSending(false);
    }
  };

  // 2. Verifikasi OTP → simpan registration_token dan lanjut ke isi profil
  const handleVerifyOtp = async (otp: string) => {
    setOtpError(null);
    setVerifying(true);

    try {
      const response = await verifyRegisterOtp(email, otp);
      setRegistrationToken(response.data.registration_token);
      setOtpOpen(false);
      setStep("profile");
    } catch (err) {
      setOtpError(formatAuthError(err, "register-otp"));
    } finally {
      setVerifying(false);
    }
  };

  // 3. Kirim ulang OTP dengan cooldown
  const handleResendOtp = async () => {
    setOtpError(null);
    setOtpNotice(null);

    try {
      const response = await resendRegisterOtp(email);
      setOtpNotice(response.meta.message || "Kode OTP baru telah dikirim.");
    } catch (err) {
      setOtpError(formatAuthError(err, "register-otp"));
    }
  };

  // 4. Finalisasi registrasi dengan registration_token
  const handleSaveProfile = async (formData: RegisterProfileFormData) => {
    setProfileError(null);
    setProfileFieldErrors({});
    setSaving(true);

    try {
      await register({
        registration_token: registrationToken,
        email,
        name: formData.fullName,
        phone: formData.phone,
        password: formData.password,
        password_confirmation: formData.confirmPassword,
        terms: true,
      });

      navigate("/login", {
        state: {
          ...(returnTo ? { from: returnTo } : {}),
          notice: "Registrasi berhasil. Silakan masuk ke akun Anda.",
        },
        replace: true,
      });
    } catch (err) {
      const fields = getApiFieldErrors(err);
      if (Object.keys(fields).length > 0) {
        setProfileFieldErrors(fields);
      } else {
        setProfileError(formatAuthError(err, "register-profile"));
      }
    } finally {
      setSaving(false);
    }
  };

  const handleGoogleAuth = () => {
    redirectToGoogle();
  };

  return (
    <main className="auth-page auth-page--hero">
      {/* MAIN CONTAINER */}
      <div className="relative z-10 mx-auto flex min-h-full w-full max-w-[1920px] items-center px-[clamp(18px,4vw,40px)] py-[clamp(20px,4vw,32px)] lg:px-[6.6%]">
        <div className="grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(340px,33.4vw)] lg:gap-[70px]">
          {/* LEFT SIDE */}
          <section className="flex flex-col justify-between gap-[clamp(18px,3vw,48px)] py-[clamp(8px,2vw,20px)] lg:max-h-[min(760px,84vh)] lg:self-center">
            {/* LOGO */}
            <img
              src="/images/dondu-logo-white.png"
              alt="DonDu — Donasi Lebih Mudah, Kebaikan Lebih Luas"
              className="h-auto w-[clamp(220px,22vw,300px)] max-w-full object-contain"
            />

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
              {step === "email" ? (
                <RegisterEmailStep
                  submitting={sending}
                  error={emailError}
                  onResetError={() => setEmailError(null)}
                  onSubmit={handleSendOtp}
                  onGoogleAuth={handleGoogleAuth}
                />
              ) : (
                <RegisterProfileStep
                  submitting={saving}
                  serverError={profileError}
                  serverFieldErrors={profileFieldErrors}
                  onResetError={() => {
                    setProfileError(null);
                    setProfileFieldErrors({});
                  }}
                  onSave={handleSaveProfile}
                />
              )}
            </div>
          </section>
        </div>
      </div>

      <RegisterOtpModal
        isOpen={otpOpen}
        email={email}
        submitting={verifying}
        error={otpError}
        notice={otpNotice}
        onVerify={handleVerifyOtp}
        onResend={handleResendOtp}
        onClose={() => setOtpOpen(false)}
        onResetError={() => setOtpError(null)}
      />
    </main>
  );
}
