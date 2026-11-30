import { Modal } from "@/shared/components/ui/Modal";
import VerifyOtpForm from "@/features/auth/components/modals/VerifyOtpForm";

interface RegisterOtpModalProps {
  isOpen: boolean;
  email: string;
  submitting?: boolean;
  error?: string | null;
  notice?: string | null;
  onVerify: (otp: string) => void;
  onResend?: () => void;
  onClose: () => void;
  onResetError?: () => void;
}

export default function RegisterOtpModal({
  isOpen,
  email,
  submitting = false,
  error = null,
  notice = null,
  onVerify,
  onResend,
  onClose,
  onResetError,
}: RegisterOtpModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      label="Verifikasi OTP"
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

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-[10px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] leading-5 text-red-600"
        >
          {error}
        </div>
      )}

      <VerifyOtpForm
        email={email}
        submitting={submitting}
        onSubmit={onVerify}
        onResend={onResend}
        onCancel={onClose}
        onResetError={onResetError}
      />
    </Modal>
  );
}
