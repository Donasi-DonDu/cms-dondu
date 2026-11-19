import { ApiError, apiPost } from "@/lib/api-client";
import type {
  CreatePasswordData,
  LoginData,
  LoginResponse,
  RegisterData,
  RegisterResponse,
} from "@/features/auth/types";

export function login(data: LoginData): Promise<LoginResponse> {
  return apiPost<LoginResponse>("login", data);
}

export function register(
  profile: RegisterData,
  password: CreatePasswordData["password"],
): Promise<RegisterResponse> {
  return apiPost<RegisterResponse>("register", {
    name: profile.fullName,
    username: profile.username,
    email: profile.email,
    password,
  });
}

const DUMMY_OTP_CODE = "123456";

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** [DUMMY] Minta kode OTP reset password dikirim ke email. */
export async function requestResetOtp(
  email: string,
): Promise<{ message: string }> {
  await delay(700);
  if (!email.includes("@")) {
    throw new ApiError("Format email tidak valid.", 422);
  }
  return {
    message: `Kode OTP dikirim ke ${email} (mode dummy: ${DUMMY_OTP_CODE}).`,
  };
}

/** [DUMMY] Verifikasi kode OTP. Hanya 123456 yang diterima. */
export async function verifyResetOtp(
  otp: string,
): Promise<{ message: string }> {
  await delay(700);
  if (otp !== DUMMY_OTP_CODE) {
    throw new ApiError(`Kode OTP salah. (mode dummy: ${DUMMY_OTP_CODE})`, 422);
  }
  return { message: "Kode OTP terverifikasi." };
}

/** [DUMMY] Simpan password baru. */
export async function resetPassword(
  password: string,
): Promise<{ message: string }> {
  await delay(700);
  if (password.length < 8) {
    throw new ApiError("Password minimal 8 karakter.", 422);
  }
  return { message: "Password berhasil diubah. Silakan masuk kembali." };
}