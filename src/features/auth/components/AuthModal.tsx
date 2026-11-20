import { useEffect, useState } from "react";

import { ApiError } from "@/lib/api-client";

import type { CreatePasswordData } from "@/features/auth/types";

import {
  requestResetOtp,
  verifyResetOtp,
  resetPassword,
} from "@/features/auth/api";

import { Modal } from "@/components/ui/Modal";

import "@/features/auth/styles/auth.css";
import ForgotPasswordForm from "@/features/auth/components/modals/ForgotPasswordModal";
import VerifyOtpForm from "@/features/auth/components/modals/VerifyOtpModal";
import ChangePasswordForm from "@/features/auth/components/modals/ChangePasswordForm";

type AuthModalStep = "forgot-password" | "verify-otp" | "change-password";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (message: string) => void;
}

function formatError(error: unknown): string {
  if (error instanceof ApiError) {
    const fieldMessages = Object.values(error.fields).flat();

    if (fieldMessages.length > 0) {
      return fieldMessages.join(" ");
    }

    return error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Terjadi kesalahan. Coba lagi.";
}

export default function AuthModal({
  isOpen,
  onClose,
  onSuccess,
}: AuthModalProps) {
  const [step, setStep] = useState<AuthModalStep>("forgot-password");

  const [forgotEmail, setForgotEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Reset state ketika modal dibuka kembali
  useEffect(() => {
    if (isOpen) {
      setStep("forgot-password");
      setForgotEmail("");
      setSubmitting(false);
      setFormError(null);
      setNotice(null);
    }
  }, [isOpen]);

  // Meminta OTP melalui email
  const handleForgotPasswordSubmit = async (data: { email: string }) => {
    setSubmitting(true);
    setFormError(null);
    setNotice(null);

    try {
      const email = data.email.trim();

      const response = await requestResetOtp(email);

      setForgotEmail(email);
      setNotice(response.message);
      setStep("verify-otp");
    } catch (error) {
      setFormError(formatError(error));
    } finally {
      setSubmitting(false);
    }
  };

  // Verifikasi OTP dummy 123456
  const handleOtpSubmit = async (otp: string) => {
    setSubmitting(true);
    setFormError(null);

    try {
      await verifyResetOtp(otp);

      setNotice(null);
      setStep("change-password");
    } catch (error) {
      setFormError(formatError(error));
    } finally {
      setSubmitting(false);
    }
  };

  // Mengubah password setelah OTP berhasil
  const handleChangePasswordSubmit = async (data: CreatePasswordData) => {
    setSubmitting(true);
    setFormError(null);

    try {
      const response = await resetPassword(data.password);

      setForgotEmail("");
      onClose();
      onSuccess?.(response.message);
    } catch (error) {
      setFormError(formatError(error));
    } finally {
      setSubmitting(false);
    }
  };

  // Kembali ke input email
  const handleBackToEmail = () => {
    setStep("forgot-password");
    setFormError(null);
    setNotice(null);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      label="Lupa Password"
      className="auth-modal"
    >
      {notice && (
        <div
          role="status"
          className="mb-4 rounded-[10px] border border-brand-200 bg-brand-50 px-3.5 py-2.5 text-[13px] leading-5 text-brand-700"
        >
          {notice}
        </div>
      )}

      {formError && (
        <div
          role="alert"
          className="mb-4 rounded-[10px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] leading-5 text-red-600"
        >
          {formError}
        </div>
      )}

      {step === "forgot-password" && (
        <ForgotPasswordForm
          onSubmit={handleForgotPasswordSubmit}
          onCancel={onClose}
          submitting={submitting}
        />
      )}

      {step === "verify-otp" && (
        <VerifyOtpForm
          email={forgotEmail}
          submitting={submitting}
          onSubmit={handleOtpSubmit}
          onResend={() =>
            handleForgotPasswordSubmit({
              email: forgotEmail,
            })
          }
          onCancel={handleBackToEmail}
          onResetError={() => setFormError(null)}
        />
      )}

      {step === "change-password" && (
        <ChangePasswordForm
          onSubmit={handleChangePasswordSubmit}
          onCancel={onClose}
          submitting={submitting}
        />
      )}
    </Modal>
  );
}
