import { useState } from "react";
import { formatAuthError } from "@/features/auth/validation";

import type { CreatePasswordData } from "@/features/auth/types";

import {
  requestResetOtp,
  resendResetOtp,
  verifyResetOtp,
  resetPassword,
} from "@/features/auth/api";

import { Modal } from "@/shared/components/ui/Modal";

import "@/features/auth/styles/auth.css";
import ForgotPasswordForm from "@/features/auth/components/modals/ForgotPasswordForm";
import VerifyOtpForm from "@/features/auth/components/modals/VerifyOtpForm";
import ChangePasswordForm from "@/features/auth/components/modals/ChangePasswordForm";

type AuthModalStep = "forgot-password" | "verify-otp" | "change-password";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (message: string) => void;
}

function ForgotPasswordModalContent({
  onClose,
  onSuccess,
}: {
  onClose: () => void;
  onSuccess?: (message: string) => void;
}) {
  const [step, setStep] = useState<AuthModalStep>("forgot-password");

  const [forgotEmail, setForgotEmail] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Meminta OTP melalui email
  const handleForgotPasswordSubmit = async (data: { email: string }) => {
    setSubmitting(true);
    setFormError(null);
    setNotice(null);

    try {
      const email = data.email.trim();

      const response = await requestResetOtp(email);

      setForgotEmail(email);
      setNotice(response.meta.message);
      setStep("verify-otp");
    } catch (error) {
      setFormError(formatAuthError(error, "forgot-password"));
    } finally {
      setSubmitting(false);
    }
  };

  // Kirim ulang OTP lupa password (dengan cooldown di backend)
  const handleResendForgotOtp = async () => {
    setSubmitting(true);
    setFormError(null);
    setNotice(null);

    try {
      const response = await resendResetOtp(forgotEmail);
      setNotice(response.meta.message || "Kode OTP baru telah dikirim.");
    } catch (error) {
      setFormError(formatAuthError(error, "forgot-otp"));
    } finally {
      setSubmitting(false);
    }
  };

  // Verifikasi OTP lupa password → ambil reset_token
  const handleOtpSubmit = async (otp: string) => {
    setSubmitting(true);
    setFormError(null);

    try {
      const response = await verifyResetOtp(forgotEmail, otp);

      setResetToken(response.data.reset_token);
      setNotice(null);
      setStep("change-password");
    } catch (error) {
      setFormError(formatAuthError(error, "forgot-otp"));
    } finally {
      setSubmitting(false);
    }
  };

  // Mengubah password setelah OTP berhasil
  const handleChangePasswordSubmit = async (data: CreatePasswordData) => {
    setSubmitting(true);
    setFormError(null);

    try {
      const response = await resetPassword({
        email: forgotEmail,
        reset_token: resetToken,
        password: data.password,
        password_confirmation: data.confirmPassword,
      });

      setForgotEmail("");
      setResetToken("");
      onClose();
      onSuccess?.(
        response.meta.message ||
          "Password berhasil diubah. Silakan masuk dengan password baru.",
      );
    } catch (error) {
      setFormError(formatAuthError(error, "reset-password"));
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
    <>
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
          onResend={handleResendForgotOtp}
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
    </>
  );
}

export default function AuthModal({
  isOpen,
  onClose,
  onSuccess,
}: AuthModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      label="Lupa Password"
      className="auth-modal"
    >
      {isOpen ? (
        <ForgotPasswordModalContent onClose={onClose} onSuccess={onSuccess} />
      ) : null}
    </Modal>
  );
}
