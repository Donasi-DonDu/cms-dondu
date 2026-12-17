import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { completeGoogleRegistration } from "@/features/auth/api";
import RegisterProfileStep, {
  type RegisterProfileFormData,
} from "@/features/auth/components/register/RegisterProfileStep";
import {
  clearPendingGoogleRegistration,
  readPendingGoogleRegistration,
  type PendingGoogleRegistration,
} from "@/features/auth/utils/googleRegistration";
import { formatAuthError, normalizePhone } from "@/features/auth/validation";
import { getApiFieldErrors } from "@/shared/lib/api-client";
import { persistAuthSession } from "@/shared/lib/auth";

import "@/features/auth/styles/auth.css";

function isPendingRegistration(
  value: unknown,
): value is PendingGoogleRegistration {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<PendingGoogleRegistration>;
  return (
    typeof candidate.registration_token === "string" &&
    candidate.registration_token.trim() !== "" &&
    typeof candidate.email === "string"
  );
}

/**
 * Halaman pengisian data diri ("Isi Datamu") untuk pengguna baru Google OAuth.
 * Memakai tampilan yang sama dengan langkah Isi Datamu pada registrasi,
 * tanpa kolom password karena autentikasi dilakukan melalui akun Google.
 */
export default function GoogleCompleteRegistrationPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const stateData = isPendingRegistration(location.state)
    ? location.state
    : null;
  const [pending] = useState<PendingGoogleRegistration | null>(
    () => stateData ?? readPendingGoogleRegistration(),
  );

  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleSave = async (formData: RegisterProfileFormData) => {
    if (!pending) return;

    setServerError(null);
    setFieldErrors({});
    setSubmitting(true);

    try {
      const response = await completeGoogleRegistration({
        registration_token: pending.registration_token,
        name: formData.fullName,
        phone: normalizePhone(formData.phone),
      });
      const data = response.data;

      persistAuthSession(
        data.token,
        {
          id: data.id,
          username: data.username,
          name: data.name,
          email: data.email,
          role: data.role,
          is_fundraiser: data.is_fundraiser,
        },
        data.refresh_token,
      );
      clearPendingGoogleRegistration();
      navigate(data.role === "admin" ? "/admin" : "/", { replace: true });
    } catch (err) {
      const apiFields = getApiFieldErrors(err);
      if (apiFields.name || apiFields.phone) {
        setFieldErrors(apiFields);
      } else if (apiFields.registration_token) {
        setServerError(apiFields.registration_token);
      } else {
        setServerError(formatAuthError(err, "register-profile"));
      }
    } finally {
      setSubmitting(false);
    }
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
              alt="DonDu - Donasi Lebih Mudah, Kebaikan Lebih Luas"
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

          {/* RIGHT SIDE - ISI DATAMU CARD */}
          <section className="flex w-full items-center justify-center">
            <div className="w-full max-w-[642px] rounded-[22px] border border-[#e9edeb] bg-white px-[clamp(20px,2.1vw,40px)] py-[clamp(16px,3.2vh,54px)] shadow-[0_18px_50px_-32px_rgba(16,24,21,0.18)]">
              {pending ? (
                <RegisterProfileStep
                  requirePassword={false}
                  initialFullName={pending.name}
                  submitting={submitting}
                  serverError={serverError}
                  serverFieldErrors={fieldErrors}
                  onResetError={() => {
                    setServerError(null);
                    setFieldErrors({});
                  }}
                  onSave={handleSave}
                />
              ) : (
                <div>
                  <h2 className="text-[clamp(20px,1.46vw,28px)] font-semibold leading-tight tracking-[-0.5px] text-[#06865d]">
                    Sesi Pendaftaran Berakhir
                  </h2>
                  <p className="mt-[clamp(6px,0.65vw,12px)] text-[clamp(13px,0.78vw,15px)] leading-[1.65] text-[#171717]">
                    Sesi pendaftaran akun Google tidak ditemukan atau telah
                    kedaluwarsa. Silakan ulangi proses masuk dengan Google.
                  </p>
                  <div className="mt-6">
                    <Link
                      to="/login"
                      replace
                      onClick={() => clearPendingGoogleRegistration()}
                      className="flex h-[clamp(36px,4.4vh,45px)] w-full cursor-pointer items-center justify-center rounded-[9px] bg-[#06865d] text-[clamp(12.5px,0.7vw,13px)] font-semibold text-white transition duration-200 hover:bg-[#05724f]"
                    >
                      Kembali ke Halaman Masuk
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
