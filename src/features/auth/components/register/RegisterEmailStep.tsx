import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";

import { AuthInput } from "@/features/auth/components/AuthInput";
import {
  AuthDivider,
  GoogleAuthButton,
} from "@/features/auth/components/GoogleAuthButton";
import {
  hasFieldErrors,
  validateRegisterEmailForm,
} from "@/features/auth/validation";

interface RegisterEmailStepProps {
  submitting?: boolean;
  error?: string | null;
  onResetError?: () => void;
  onSubmit: (email: string) => void;
  onGoogleAuth?: () => void;
}

export default function RegisterEmailStep({
  submitting = false,
  error = null,
  onResetError,
  onSubmit,
  onGoogleAuth,
}: RegisterEmailStepProps) {
  const [email, setEmail] = useState("");
  const [fieldError, setFieldError] = useState<string | undefined>(undefined);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const errors = validateRegisterEmailForm({ email });
    if (hasFieldErrors(errors)) {
      setFieldError(errors.email);
      return;
    }

    setFieldError(undefined);
    onSubmit(email.trim());
  };

  return (
    <>
      {/* CARD HEADING */}
      <div className="mb-[clamp(10px,1.6vh,24px)]">
        <h2 className="text-[clamp(20px,1.46vw,28px)] font-semibold leading-tight tracking-[-0.5px] text-[#06865d]">
          Belum Punya Akun?
        </h2>

        <p className="mt-[clamp(6px,0.65vw,12px)] text-[clamp(13px,0.78vw,15px)] leading-[1.65] text-[#171717]">
          Daftar untuk mulai menemukan dan menyalurkan bantuan melalui Dondu
        </p>
      </div>

      {/* EMAIL FORM */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-[clamp(7px,1.7vh,18px)]"
      >
        <AuthInput
          id="register-email"
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="xxxx@gmail.com"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (fieldError) setFieldError(undefined);
            onResetError?.();
          }}
          error={fieldError ?? error ?? undefined}
          required
        />

        <button
          type="submit"
          disabled={submitting}
          className="h-[clamp(36px,4.4vh,45px)] w-full rounded-[9px] bg-[#06865d] text-[clamp(12.5px,0.7vw,13px)] font-semibold text-white
          transition duration-200 hover:bg-[#05724f] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Mengirim..." : "Kirim"}
        </button>
      </form>

      {/* Divider ATAU */}
      <AuthDivider />

      {/* Masuk dengan Google */}
      <GoogleAuthButton onClick={onGoogleAuth} />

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
    </>
  );
}
