import { ApiError, formatError } from "@/shared/lib/api-client";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_PATTERN = /^(\+62|62|0)8\d{7,12}$/;

export type FieldErrors<K extends string> = Partial<Record<K, string>>;

export type AuthErrorContext =
  | "login"
  | "register-email"
  | "register-otp"
  | "register-profile"
  | "forgot-password"
  | "forgot-otp"
  | "reset-password";

export function validateEmailField(value: string): string | undefined {
  const email = value.trim();

  if (!email) {
    return "Email wajib diisi.";
  }

  if (!EMAIL_PATTERN.test(email)) {
    return "Format email tidak valid (contoh: nama@email.com).";
  }

  return undefined;
}

export function validateLoginForm(values: {
  email: string;
  password: string;
}): FieldErrors<"email" | "password"> {
  const errors: FieldErrors<"email" | "password"> = {};

  const emailError = validateEmailField(values.email);
  if (emailError) errors.email = emailError;

  if (!values.password) {
    errors.password = "Password wajib diisi.";
  } else if (values.password.length < 6) {
    errors.password = "Password minimal 6 karakter.";
  }

  return errors;
}

export function validateRegisterEmailForm(values: {
  email: string;
}): FieldErrors<"email"> {
  const errors: FieldErrors<"email"> = {};
  const emailError = validateEmailField(values.email);
  if (emailError) errors.email = emailError;
  return errors;
}

export function validateNewPasswordFields(values: {
  password: string;
  confirmPassword: string;
}): FieldErrors<"password" | "confirmPassword"> {
  const errors: FieldErrors<"password" | "confirmPassword"> = {};

  if (!values.password) {
    errors.password = "Password wajib diisi.";
  } else if (values.password.length < 8) {
    errors.password = "Password minimal 8 karakter.";
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = "Konfirmasi password wajib diisi.";
  } else if (values.password !== values.confirmPassword) {
    errors.confirmPassword = "Password dan konfirmasi password tidak sama.";
  }

  return errors;
}

function validateNameAndPhone(values: {
  name: string;
  phone: string;
}): FieldErrors<"name" | "phone"> {
  const errors: FieldErrors<"name" | "phone"> = {};

  const trimmedName = values.name.trim();
  if (!trimmedName) {
    errors.name = "Nama lengkap wajib diisi.";
  } else if (trimmedName.length < 2) {
    errors.name = "Nama lengkap minimal 2 karakter.";
  }

  const normalizedPhone = normalizePhone(values.phone);
  if (!normalizedPhone) {
    errors.phone = "Nomor telepon wajib diisi.";
  } else if (!PHONE_PATTERN.test(normalizedPhone)) {
    errors.phone =
      "Format nomor telepon tidak valid (contoh: 081234567890).";
  }

  return errors;
}

function validateTermsAcceptance(values: {
  openedTerms: boolean;
  acceptedTerms: boolean;
}): string | undefined {
  if (!values.openedTerms) {
    return "Silakan buka dan baca Syarat & Ketentuan terlebih dahulu.";
  }
  if (!values.acceptedTerms) {
    return "Silakan setujui Syarat & Ketentuan Dondu.";
  }
  return undefined;
}

export function normalizePhone(phone: string): string {
  return phone.trim().replace(/[\s()-]/g, "");
}

export function validateGoogleCompleteProfileForm(values: {
  fullName: string;
  phone: string;
  openedTerms: boolean;
  acceptedTerms: boolean;
}): FieldErrors<"fullName" | "phone" | "terms"> {
  const errors: FieldErrors<"fullName" | "phone" | "terms"> = {};

  const identityErrors = validateNameAndPhone({
    name: values.fullName,
    phone: values.phone,
  });
  if (identityErrors.name) errors.fullName = identityErrors.name;
  if (identityErrors.phone) errors.phone = identityErrors.phone;

  const termsError = validateTermsAcceptance(values);
  if (termsError) errors.terms = termsError;

  return errors;
}

export function validateRegisterProfileForm(values: {
  fullName: string;
  phone: string;
  password: string;
  confirmPassword: string;
  openedTerms: boolean;
  acceptedTerms: boolean;
}): FieldErrors<"fullName" | "phone" | "password" | "confirmPassword" | "terms"> {
  const errors: FieldErrors<
    "fullName" | "phone" | "password" | "confirmPassword" | "terms"
  > = {};

  const identityErrors = validateNameAndPhone({
    name: values.fullName,
    phone: values.phone,
  });
  if (identityErrors.name) errors.fullName = identityErrors.name;
  if (identityErrors.phone) errors.phone = identityErrors.phone;

  const passwordErrors = validateNewPasswordFields({
    password: values.password,
    confirmPassword: values.confirmPassword,
  });
  if (passwordErrors.password) errors.password = passwordErrors.password;
  if (passwordErrors.confirmPassword) {
    errors.confirmPassword = passwordErrors.confirmPassword;
  }

  const termsError = validateTermsAcceptance(values);
  if (termsError) errors.terms = termsError;

  return errors;
}

export function hasFieldErrors(errors: Record<string, string | undefined>): boolean {
  return Object.values(errors).some(Boolean);
}

export function formatAuthError(
  error: unknown,
  context: AuthErrorContext,
): string {
  if (error instanceof ApiError) {
    const fieldMessages = Object.values(error.fields).flat();
    if (fieldMessages.length > 0) {
      return fieldMessages.join(" ");
    }

    if (context === "login" && error.status === 401) {
      if (
        !error.message ||
        /^(unauthorized|unauthenticated|invalid|wrong|incorrect|failed|permintaan gagal)/i.test(
          error.message,
        )
      ) {
        return "Email atau password yang kamu masukkan salah.";
      }
    }

    if (
      (context === "register-otp" || context === "forgot-otp") &&
      error.status === 429
    ) {
      return "Terlalu banyak percobaan kode OTP. Silakan tunggu sebentar, lalu minta kode OTP baru.";
    }

    if (
      (context === "register-otp" || context === "forgot-otp") &&
      (error.status === 400 || error.status === 401 || error.status === 422)
    ) {
      return error.message || "Kode OTP tidak valid atau sudah kedaluwarsa.";
    }

    if (context === "forgot-password" && error.status === 404) {
      return "Email tersebut belum terdaftar di akun Dondu.";
    }

    if (context === "register-profile") {
      if (error.status === 409) {
        return "Email atau nomor telepon sudah terdaftar. Silakan gunakan data lain atau masuk ke akun yang ada.";
      }
      if (error.status === 400 || error.status === 401) {
        return "Sesi pendaftaran tidak valid atau sudah kedaluwarsa. Silakan daftar ulang dari awal.";
      }
      if (error.status === 422) {
        return (
          error.message ||
          "Data yang dimasukkan tidak valid. Periksa kembali isian formulir."
        );
      }
      if (error.status && error.status >= 500) {
        return "Terjadi gangguan pada server. Silakan coba beberapa saat lagi.";
      }
    }

    return error.message;
  }

  return formatError(error);
}
