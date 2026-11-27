import { useState, type FormEvent } from "react";
import { AuthInput } from "@/features/auth/components/AuthInput";
import {
  hasFieldErrors,
  validateNewPasswordFields,
  type FieldErrors,
} from "@/features/auth/validation";

interface ChangePasswordFormProps {
  onSubmit?: (data: { password: string; confirmPassword: string }) => void;
  onSwitchToLogin?: () => void;
  onCancel?: () => void;
  submitting?: boolean;
}

export default function ChangePasswordForm({
  onSubmit,
  onCancel,
  submitting = false,
}: ChangePasswordFormProps) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<
    FieldErrors<"password" | "confirmPassword">
  >({});

  const clearError = (field: "password" | "confirmPassword") => {
    setFieldErrors((prev) =>
      prev[field] ? { ...prev, [field]: undefined } : prev,
    );
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const errors = validateNewPasswordFields({ password, confirmPassword });
    if (hasFieldErrors(errors)) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    onSubmit?.({ password, confirmPassword });
  };

  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-[clamp(14px,1.35vw,26px)]">
        <h2 className="text-[clamp(21px,1.46vw,28px)] font-semibold leading-[1.25] text-[#06865d]">
          Ubah Password?
        </h2>

        <p className="mt-[clamp(8px,0.75vw,14px)] max-w-[34em] text-[clamp(13.5px,0.78vw,15px)] leading-[1.65] text-[#171717]">
          Lupa password? Jangan khawatir, atur ulang password-mu dengan mudah di
          sini
        </p>
      </div>

      {/* Change Password Form */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-[clamp(12px,0.85vw,16px)]"
      >
        <AuthInput
          id="change-password"
          label="Password Baru"
          type="password"
          autoComplete="new-password"
          placeholder="Buat password (min. 8 karakter)"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            clearError("password");
          }}
          error={fieldErrors.password}
          required
        />

        <AuthInput
          id="confirm-change-password"
          label="Konfirmasi Password"
          type="password"
          autoComplete="new-password"
          placeholder="Ulangi password"
          value={confirmPassword}
          onChange={(event) => {
            setConfirmPassword(event.target.value);
            clearError("confirmPassword");
          }}
          error={fieldErrors.confirmPassword}
          required
        />

        {/* Buttons */}
        <div className="mt-[clamp(16px,1.35vw,26px)] flex flex-wrap items-center justify-end gap-[10px]">
          <button
            type="button"
            onClick={onCancel}
            className="h-[clamp(38px,2.3vw,44px)] rounded-[8px] border border-[#bdbdbd] px-[clamp(18px,1.35vw,26px)] text-[clamp(12.5px,0.7vw,13px)] font-medium text-[#171717] transition hover:bg-[#f5f5f5]"
          >
            Kembali
          </button>

          <button
            type="submit"
            disabled={submitting}
            className="h-[clamp(38px,2.3vw,44px)] min-w-[110px] rounded-[8px] bg-[#06865d] px-[clamp(18px,1.35vw,26px)] text-[clamp(12.5px,0.7vw,13px)] font-semibold text-white transition hover:bg-[#05724f] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Menyimpan..." : "Kirim"}
          </button>
        </div>
      </form>
    </div>
  );
}
