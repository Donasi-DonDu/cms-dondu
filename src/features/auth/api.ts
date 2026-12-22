import { apiPost, buildUrl } from "@/shared/lib/api-client";
import type {
  ForgotPasswordResendOtpResponse,
  ForgotPasswordResponse,
  ForgotVerifyOtpResponse,
  GoogleCompleteRegistrationData,
  GoogleCompleteRegistrationResponse,
  GoogleExchangeResponse,
  LoginData,
  LoginResponse,
  LogoutResponse,
  RegisterData,
  RegisterResendOtpResponse,
  RegisterResponse,
  RegisterSendOtpResponse,
  RegisterVerifyOtpResponse,
  ResetPasswordData,
  ResetPasswordResponse,
} from "@/features/auth/types";

export function sendRegisterOtp(
  email: string,
): Promise<RegisterSendOtpResponse> {
  return apiPost<RegisterSendOtpResponse>("auth/register/send-otp", { email });
}

export function resendRegisterOtp(
  email: string,
): Promise<RegisterResendOtpResponse> {
  return apiPost<RegisterResendOtpResponse>("auth/register/resend-otp", {
    email,
  });
}

export function verifyRegisterOtp(
  email: string,
  otp: string,
): Promise<RegisterVerifyOtpResponse> {
  return apiPost<RegisterVerifyOtpResponse>("auth/register/verify-otp", {
    email,
    otp,
  });
}

export function register(data: RegisterData): Promise<RegisterResponse> {
  return apiPost<RegisterResponse>("auth/register", data);
}

export function login(data: LoginData): Promise<LoginResponse> {
  return apiPost<LoginResponse>("auth/login", data);
}

export function logout(
  token: string,
  refreshToken?: string | null,
): Promise<LogoutResponse> {
  return apiPost<LogoutResponse>(
    "auth/logout",
    refreshToken ? { refresh_token: refreshToken } : {},
    { token },
  );
}

export function getGoogleRedirectUrl(): string {
  return buildUrl("auth/google/redirect");
}

export function redirectToGoogle(): void {
  window.location.href = getGoogleRedirectUrl();
}

export function exchangeGoogleCode(code: string): Promise<GoogleExchangeResponse> {
  return apiPost<GoogleExchangeResponse>("auth/google/exchange", { code });
}

export function completeGoogleRegistration(
  data: GoogleCompleteRegistrationData,
): Promise<GoogleCompleteRegistrationResponse> {
  return apiPost<GoogleCompleteRegistrationResponse>(
    "auth/google/complete-registration",
    data,
  );
}

export function requestResetOtp(
  email: string,
): Promise<ForgotPasswordResponse> {
  return apiPost<ForgotPasswordResponse>("auth/forgot-password", { email });
}

export function resendResetOtp(
  email: string,
): Promise<ForgotPasswordResendOtpResponse> {
  return apiPost<ForgotPasswordResendOtpResponse>(
    "auth/forgot-password/resend-otp",
    { email },
  );
}

export function verifyResetOtp(
  email: string,
  otp: string,
): Promise<ForgotVerifyOtpResponse> {
  return apiPost<ForgotVerifyOtpResponse>("auth/forgot-password/verify-otp", {
    email,
    otp,
  });
}

export function resetPassword(
  payload: ResetPasswordData,
): Promise<ResetPasswordResponse> {
  return apiPost<ResetPasswordResponse>("auth/reset-password", payload);
}
