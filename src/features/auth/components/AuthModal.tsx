import { useState } from "react";
import type { AuthModalProps } from "@/features/landing/types";
import type {
  AuthModalStep,
  CreatePasswordData,
  LoginData,
  RegisterData,
} from "@/features/auth/types";
import "@/features/auth/styles/auth.css";
import { ApiError } from "@/lib/api-client";
import { STORAGE_KEYS } from "@/lib/constants";
import {
  login,
  register,
  requestResetOtp,
  verifyResetOtp,
  resetPassword,
} from "@/features/auth/api";
import { Modal } from "@/components/ui/Modal";
import LoginForm from "@/features/auth/pages/LoginForm";
import RegisterForm from "@/features/auth/pages/RegisterForm";
import CreatePasswordForm from "@/features/auth/pages/CreatePasswordForm";
import ForgotPasswordForm from "@/features/auth/pages/ForgotPasswordForm";
import VerifyOtpForm from "@/features/auth/pages/VerifyOtpForm";
import ChangePasswordForm from "@/features/auth/pages/ChangePasswordForm";

const STEP_LABEL: Record<AuthModalStep, string> = {
  login: "Masuk ke akun",
  register: "Daftar akun baru",
  "create-password": "Buat password",
  "forgot-password": "Lupa password",
  "verify-otp": "Verifikasi OTP",
  "change-password": "Buat password baru",
};

/** Rapikan pesan error dari API (prioritaskan pesan per-field, lalu message). */
function formatError(error: unknown): string {
  if (error instanceof ApiError) {
    const fieldMessages = Object.values(error.fields).flat();
    if (fieldMessages.length > 0) return fieldMessages.join(" ");
    return error.message;
  }
  if (error instanceof Error) return error.message;
  return "Terjadi kesalahan. Coba lagi.";
}

export default function AuthModal({
  isOpen,
  mode,
  onClose,
  onSwitchMode,
}: AuthModalProps) {
  const [step, setStep] = useState<AuthModalStep>(mode);
  const [registerData, setRegisterData] = useState<RegisterData | null>(null);
  const [forgotEmail, setForgotEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [prevOpen, setPrevOpen] = useState(isOpen);
  if (isOpen !== prevOpen) {
    setPrevOpen(isOpen);
    if (isOpen) {
      setStep(mode);
      setRegisterData(null);
      setForgotEmail("");
      setSubmitting(false);
      setFormError(null);
      setNotice(null);
    }
  }

  const goToLogin = () => {
    setStep("login");
    setFormError(null);
    onSwitchMode?.("login");
  };

  const goToRegister = () => {
    setStep("register");
    setFormError(null);
    setNotice(null);
    onSwitchMode?.("register");
  };

  const goToForgotPassword = () => {
    setStep("forgot-password");
    setFormError(null);
    setNotice(null);
  };

  // [DUMMY] Email → kirim OTP → step Verifikasi OTP
  const handleForgotPasswordSubmit = async (data: { email: string }) => {
    setSubmitting(true);
    setFormError(null);
    try {
      const response = await requestResetOtp(data.email.trim());
      setForgotEmail(data.email.trim());
      setNotice(response.message);
      setStep("verify-otp");
    } catch (error) {
      setFormError(formatError(error));
    } finally {
      setSubmitting(false);
    }
  };

  // [DUMMY] OTP 123456 → step Buat Password Baru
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

  // [DUMMY] Password baru → kembali ke Login + pesan sukses
  const handleChangePasswordSubmit = async (data: CreatePasswordData) => {
    setSubmitting(true);
    setFormError(null);
    try {
      const response = await resetPassword(data.password);
      setForgotEmail("");
      goToLogin();
      setNotice(response.message);
    } catch (error) {
      setFormError(formatError(error));
    } finally {
      setSubmitting(false);
    }
  };

  // POST /api/login → simpan token → tutup modal (Beranda)
  const handleLoginSubmit = async (data: LoginData) => {
    setSubmitting(true);
    setFormError(null);
    try {
      const response = await login(data);
      localStorage.setItem(STORAGE_KEYS.token, response.data.token);
      localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(response.data));
      onClose();
    } catch (error) {
      setFormError(formatError(error));
    } finally {
      setSubmitting(false);
    }
  };

  // Tombol "Konfirmasi" RegisterForm → simpan data → step Buat Password
  const handleRegisterConfirm = (data: RegisterData) => {
    setRegisterData(data);
    setFormError(null);
    setStep("create-password");
  };

  // Tombol "Konfirmasi" CreatePasswordForm → POST /api/register → pesan sukses → pindah ke Login
  const handleCreatePasswordSubmit = async (data: CreatePasswordData) => {
    if (!registerData) return;
    setSubmitting(true);
    setFormError(null);
    try {
      const response = await register(registerData, data.password);
      setRegisterData(null);
      goToLogin();
      setNotice(response.message); // "Registrasi berhasil. Silakan masuk ke halaman login."
    } catch (error) {
      setFormError(formatError(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      label={STEP_LABEL[step]}
      className="auth-modal"
    >
      {notice ? (
        <div
          role="status"
          className="mb-4 rounded-[10px] border border-brand-200 bg-brand-50 px-3.5 py-2.5 text-[13px] leading-5 text-brand-700"
        >
          {notice}
        </div>
      ) : null}

      {formError ? (
        <div
          role="alert"
          className="mb-4 rounded-[10px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] leading-5 text-red-600"
        >
          {formError}
        </div>
      ) : null}

      {step === "login" ? (
        <LoginForm
          onSubmit={handleLoginSubmit}
          onSwitchToRegister={goToRegister}
          onSwitchToForgotPassword={goToForgotPassword}
          submitting={submitting}
        />
      ) : null}

      {step === "register" ? (
        <RegisterForm
          onSubmit={handleRegisterConfirm}
          onSwitchToLogin={goToLogin}
        />
      ) : null}

      {step === "create-password" ? (
        <CreatePasswordForm
          onSubmit={handleCreatePasswordSubmit}
          onSwitchToLogin={goToLogin}
          submitting={submitting}
        />
      ) : null}

      {step === "forgot-password" ? (
        <ForgotPasswordForm
          onSubmit={handleForgotPasswordSubmit}
          onCancel={goToLogin}
          submitting={submitting}
        />
      ) : null}

      {step === "verify-otp" ? (
        <VerifyOtpForm
          email={forgotEmail}
          submitting={submitting}
          onSubmit={handleOtpSubmit}
          onResend={() => handleForgotPasswordSubmit({ email: forgotEmail })}
          onCancel={goToForgotPassword}
          onResetError={() => setFormError(null)}
        />
      ) : null}

      {step === "change-password" ? (
        <ChangePasswordForm
          onSubmit={handleChangePasswordSubmit}
          onSwitchToLogin={goToLogin}
          submitting={submitting}
        />
      ) : null}
    </Modal>
  );
}
