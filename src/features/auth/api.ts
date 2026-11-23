import { apiPost } from "@/lib/api-client";
import type {
  ForgotPasswordResponse,
  ForgotVerifyOtpResponse,
  LoginData,
  LoginResponse,
  LogoutResponse,
  RegisterData,
  RegisterResponse,
  ResetPasswordResponse,
} from "@/features/auth/types";

// ---- Auth dasar ----

/** POST /api/login — { email, password } */
export function login(data: LoginData): Promise<LoginResponse> {
  return apiPost<LoginResponse>("login", data);
}

/** POST /api/logout — butuh Authorization: Bearer <token> */
export function logout(token: string): Promise<LogoutResponse> {
  return apiPost<LogoutResponse>("logout", {}, { token });
}

/** POST /api/register — registrasi publik, role otomatis "user". */
export function register(data: RegisterData): Promise<RegisterResponse> {
  return apiPost<RegisterResponse>("register", data);
}

// ---- Lupa password ----

/** POST /api/forgot-password — kirim OTP (juga dipakai untuk kirim ulang). */
export function requestResetOtp(
  email: string,
): Promise<ForgotPasswordResponse> {
  return apiPost<ForgotPasswordResponse>("forgot-password", { email });
}

/** POST /api/forgot-password/verify-otp → menghasilkan reset_token */
export function verifyResetOtp(
  email: string,
  otp: string,
): Promise<ForgotVerifyOtpResponse> {
  return apiPost<ForgotVerifyOtpResponse>("forgot-password/verify-otp", {
    email,
    otp,
  });
}

/** POST /api/reset-password */
export function resetPassword(payload: {
  email: string;
  reset_token: string;
  password: string;
  password_confirmation: string;
}): Promise<ResetPasswordResponse> {
  return apiPost<ResetPasswordResponse>("reset-password", payload);
}
