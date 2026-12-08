import { STORAGE_KEYS } from "@/shared/constants/storage";
import {
  ApiError,
  apiGet,
  apiPost,
  buildUrl,
  type ApiResponse,
} from "@/shared/lib/api-client";
import type {
  FundraiserApplicationStatus,
  FundraiserSubmissionSummary,
  FundraiserWizardState,
} from "../types/fundraiser";

const FUNDRAISER_SUBMISSION_STORAGE_KEY = "dondu-fundraiser-submission";

export interface FundraiserBankOption {
  code: string;
  name: string;
}

export const FUNDRAISER_BANKS: readonly FundraiserBankOption[] = [
  { code: "BCA", name: "BCA" },
  { code: "BRI", name: "BRI" },
  { code: "BNI", name: "BNI" },
  { code: "MANDIRI", name: "Mandiri" },
  { code: "BSI", name: "BSI" },
  { code: "CIMB", name: "CIMB Niaga" },
  { code: "PERMATA", name: "Permata" },
  { code: "DANAMON", name: "Danamon" },
];

const DEFAULT_SUBMISSION_SUMMARY: FundraiserSubmissionSummary = {
  status: "none",
  registrationNumber: "",
  submittedAtLabel: "",
  steps: {
    emailVerified: false,
    ktpVerified: false,
    faceVerified: false,
    personalDataVerified: false,
    primaryAccountVerified: false,
    bankAccountVerified: false,
  },
};

function readStoredSubmission(): FundraiserSubmissionSummary | null {
  try {
    const raw = localStorage.getItem(FUNDRAISER_SUBMISSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<FundraiserSubmissionSummary>;
    if (!parsed || typeof parsed !== "object" || !parsed.status) return null;

    return {
      ...DEFAULT_SUBMISSION_SUMMARY,
      ...parsed,
      steps: {
        ...DEFAULT_SUBMISSION_SUMMARY.steps,
        ...(parsed.steps ?? {}),
      },
    };
  } catch {
    return null;
  }
}

function writeStoredSubmission(summary: FundraiserSubmissionSummary): void {
  try {
    localStorage.setItem(
      FUNDRAISER_SUBMISSION_STORAGE_KEY,
      JSON.stringify(summary),
    );
  } catch {
    // Abaikan error penyimpanan browser (mis. private mode / kuota penuh).
  }
}

function getAuthToken(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEYS.token);
  } catch {
    return null;
  }
}

function generateRegistrationNumber(): string {
  const digits = Math.floor(100000 + Math.random() * 900000);
  return `PG-${digits}`;
}

function formatIndonesianTimestamp(date: Date): string {
  const datePart = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(date);

  const timePart = new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Jakarta",
  })
    .format(date)
    .replace(".", ":");

  return `${datePart}, ${timePart} WIB`;
}

function isValidStatus(value: unknown): value is FundraiserApplicationStatus {
  return (
    value === "none" ||
    value === "pending" ||
    value === "approved" ||
    value === "rejected"
  );
}

function normalizeRemoteStatus(
  value: unknown,
): FundraiserApplicationStatus | null {
  if (isValidStatus(value)) return value;
  if (value === "under_review") return "pending";
  if (value === "revision_needed") return "rejected";
  return null;
}

/** Ambil string non-kosong dari nilai server, atau `undefined`. */
function toStringValue(value: unknown): string | undefined {
  if (typeof value === "string" && value.trim()) return value.trim();
  return undefined;
}

/**
 * Mengambil status verifikasi penggalang dana dari localStorage dan/atau backend.
 * Jatuh kembali secara aman ke localStorage atau status `"none"` saat offline/401/404.
 */
export async function getFundraiserVerificationStatus(): Promise<FundraiserSubmissionSummary> {
  const localSummary = readStoredSubmission();
  const token = getAuthToken();

  if (!token) {
    return localSummary ?? DEFAULT_SUBMISSION_SUMMARY;
  }

  try {
    // Utamakan endpoint automated KYC; fallback ke endpoint status legacy.
    let payload: Record<string, unknown> | null = null;
    try {
      const me = await apiGet<ApiResponse<unknown> | unknown>(
        "/fundraiser-verifications/me",
        { token },
      );
      const meData =
        me && typeof me === "object" && "data" in me
          ? (me as ApiResponse<unknown>).data
          : me;
      if (meData && typeof meData === "object") {
        payload = meData as Record<string, unknown>;
      }
    } catch {
      payload = null;
    }

    if (!payload) {
      const response = await apiGet<
        | ApiResponse<Record<string, unknown>>
        | Record<string, unknown>
      >("/fundraiser-verification/status", { token });
      const data =
        response && typeof response === "object" && "data" in response
          ? response.data
          : response;
      if (data && typeof data === "object") {
        payload = data as Record<string, unknown>;
      }
    }

    if (payload) {
      // Bentuk /me: { fundraiser_status, application: {...} } — gabung jadi satu.
      const application =
        payload.application && typeof payload.application === "object"
          ? (payload.application as Record<string, unknown>)
          : {};
      const merged: Record<string, unknown> = {
        ...application,
        ...payload,
        status:
          payload.status ??
          application.status ??
          payload.fundraiser_status ??
          application.fundraiser_status,
      };

      const remoteStatus =
        normalizeRemoteStatus(merged.status) ??
        localSummary?.status ??
        "none";

      const remoteTimestamp =
        merged.submitted_at ?? merged.created_at ?? payload.submitted_at;
      const formattedRemoteDate = remoteTimestamp
        ? formatIndonesianTimestamp(new Date(String(remoteTimestamp)))
        : undefined;

      const remoteSummary: FundraiserSubmissionSummary = {
        status: remoteStatus,
        registrationNumber:
          toStringValue(merged.registrationNumber) ??
          toStringValue(merged.registration_number) ??
          (merged.id !== undefined ? `PG-${merged.id}` : undefined) ??
          localSummary?.registrationNumber ??
          "",
        submittedAtLabel:
          toStringValue(merged.submittedAtLabel) ??
          formattedRemoteDate ??
          localSummary?.submittedAtLabel ??
          "",
        rejectionReason: toStringValue(
          merged.rejection_reason ??
            merged.kyc_notes ??
            merged.revision_notes ??
            merged.notes,
        ),
        steps: {
          ...DEFAULT_SUBMISSION_SUMMARY.steps,
          ...(localSummary?.steps ?? {}),
        },
        personalData: localSummary?.personalData,
        bankData: localSummary?.bankData,
      };

      if (remoteSummary.status !== "none") {
        writeStoredSubmission(remoteSummary);
      }

      return remoteSummary;
    }
  } catch {
    // Fallback ke penyimpanan lokal bila backend belum tersedia / 401 / 404.
  }

  return localSummary ?? DEFAULT_SUBMISSION_SUMMARY;
}

/**
 * Mengirim pengajuan verifikasi penggalang dana ke backend (jika token tersedia)
 * dan selalu menyimpan ringkasan status `pending` ke localStorage.
 *
 * Urutan: KYC otomatis multipart (`/fundraiser-verifications`) dulu;
 * bila jaringan gagal, jatuh ke jalur legacy (`/uploads` + `/fundraiser-verification`).
 * Galat 422 KYC diteruskan ke pemanggil agar pesan per-field tampil.
 */
export async function submitFundraiserVerification(
  state: FundraiserWizardState,
): Promise<FundraiserSubmissionSummary> {
  const token = getAuthToken();

  const summary: FundraiserSubmissionSummary = {
    status: "pending",
    registrationNumber: generateRegistrationNumber(),
    submittedAtLabel: formatIndonesianTimestamp(new Date()),
    steps: {
      emailVerified: state.emailVerified,
      ktpVerified: state.ktpCaptured,
      faceVerified: state.faceCaptured,
      personalDataVerified: Boolean(
        state.personalData.fullName.trim() && state.personalData.nik.trim(),
      ),
      primaryAccountVerified: true,
      bankAccountVerified: Boolean(
        state.bankData.accountNumber.trim() && state.bankData.agreedDeclaration,
      ),
    },
    personalData: { ...state.personalData },
    bankData: { ...state.bankData },
  };

  if (token) {
    // Siapkan berkas KTP & selfie (kamera menghasilkan data URL, unggahan file langsung File).
    const ktpFile =
      state.ktpFile ??
      (state.ktpPreviewUrl
        ? await dataUrlToFile(state.ktpPreviewUrl, "ktp.jpg")
        : null);
    const selfieFile = state.facePreviewUrl
      ? await dataUrlToFile(state.facePreviewUrl, "selfie.jpg")
      : null;

    if (ktpFile && selfieFile) {
      try {
        await submitAutomatedKyc({
          fullName: state.personalData.fullName,
          nik: state.personalData.nik,
          ktpFile,
          selfieFile,
        });

        writeStoredSubmission(summary);
        return summary;
      } catch (error) {
        // 422 (wajah tidak terdeteksi/tidak cocok, NIK salah, dll.) → tampilkan, jangan fallback.
        if (error instanceof ApiError && error.status === 422) {
          throw error;
        }
        // Gangguan jaringan/server → lanjut ke jalur legacy di bawah.
      }
    }

    // ── Fallback legacy: unggah KTP lalu submit biasa ──
    let ktpImagePath: string | undefined;
    if (state.ktpFile) {
      try {
        const formData = new FormData();
        formData.append("file", state.ktpFile);
        formData.append("type", "ktp");

        const uploadResponse = await fetch(buildUrl("/uploads"), {
          method: "POST",
          headers: {
            Accept: "application/json",
            "ngrok-skip-browser-warning": "true",
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        });

        if (uploadResponse.ok) {
          const uploadPayload = (await uploadResponse
            .json()
            .catch(() => null)) as {
            data?: { path?: string; url?: string | null };
            path?: string;
            url?: string | null;
          } | null;
          ktpImagePath =
            uploadPayload?.data?.path ??
            uploadPayload?.path ??
            uploadPayload?.data?.url ??
            uploadPayload?.url ??
            undefined;
        }
      } catch {
        // Abaikan kegagalan unggah saat mode demo/offline.
      }
    }

    try {
      await apiPost<ApiResponse<unknown> | unknown>(
        "/fundraiser-verification",
        {
          ktp_number: state.personalData.nik.trim(),
          ...(ktpImagePath ? { ktp_image_url: ktpImagePath } : {}),
        },
        { token },
      );
    } catch {
      // Tetap lanjutkan penyimpanan lokal agar halaman status berjalan mulus.
    }
  }

  writeStoredSubmission(summary);
  return summary;
}

/** Menghapus status pengajuan penggalang dana yang tersimpan di localStorage. */
export function resetLocalFundraiserSubmission(): void {
  try {
    localStorage.removeItem(FUNDRAISER_SUBMISSION_STORAGE_KEY);
  } catch {
    // Abaikan error localStorage.
  }
}

// ── OTP email penggalang dana ──

/** Mengirim kode OTP verifikasi email ke alamat yang dituju. */
export async function sendFundraiserOtp(email: string): Promise<void> {
  await apiPost<ApiResponse<unknown> | unknown>(
    "/fundraiser-verification/send-otp",
    { email: email.trim() },
    { token: getAuthToken() ?? undefined },
  );
}

/** Mengirim ulang kode OTP (dipanggil setelah cooldown). */
export async function resendFundraiserOtp(email: string): Promise<void> {
  await apiPost<ApiResponse<unknown> | unknown>(
    "/fundraiser-verification/resend-otp",
    { email: email.trim() },
    { token: getAuthToken() ?? undefined },
  );
}

/**
 * Memverifikasi kode OTP 6 digit. Mengembalikan `verification_token`
 * bila backend memberikannya; melempar `ApiError` (termasuk 422) saat gagal.
 */
export async function verifyFundraiserOtp(
  email: string,
  otp: string,
): Promise<string | null> {
  const payload = await apiPost<
    ApiResponse<Record<string, unknown>> | Record<string, unknown>
  >(
    "/fundraiser-verification/verify-otp",
    { email: email.trim(), otp: otp.trim() },
    { token: getAuthToken() ?? undefined },
  );

  const data =
    payload && typeof payload === "object" && "data" in payload
      ? (payload as ApiResponse<Record<string, unknown>>).data
      : payload;

  if (data && typeof data === "object") {
    const token =
      (data as Record<string, unknown>).verification_token ??
      (data as Record<string, unknown>).token;
    if (typeof token === "string" && token) return token;
  }

  return null;
}

// ── Submit KYC automated (multipart) ──

/** Mengubah data URL (hasil kamera) menjadi `File` untuk unggahan multipart. */
export async function dataUrlToFile(
  dataUrl: string,
  fileName: string,
): Promise<File | null> {
  try {
    const response = await fetch(dataUrl);
    const blob = await response.blob();
    return new File([blob], fileName, {
      type: blob.type || "image/jpeg",
    });
  } catch {
    return null;
  }
}

export interface AutomatedKycPayload {
  fullName: string;
  nik: string;
  ktpFile: File;
  selfieFile: File;
}

/**
 * Mengirim verifikasi KYC otomatis ke `POST /fundraiser-verifications`
 * (multipart: `full_name`, `nik`, `ktp_image`, `selfie_image`).
 * 422 dilempar sebagai `ApiError` berisi pesan per-field dari `meta.errors`.
 */
export async function submitAutomatedKyc(
  payload: AutomatedKycPayload,
): Promise<void> {
  const formData = new FormData();
  formData.append("full_name", payload.fullName.trim());
  formData.append("nik", payload.nik.trim());
  formData.append("ktp_image", payload.ktpFile);
  formData.append("selfie_image", payload.selfieFile);

  const response = await fetch(buildUrl("/fundraiser-verifications"), {
    method: "POST",
    headers: {
      Accept: "application/json",
      "ngrok-skip-browser-warning": "true",
      ...(getAuthToken()
        ? { Authorization: `Bearer ${getAuthToken()}` }
        : {}),
    },
    body: formData,
  });

  if (response.ok) return;

  const payloadJson = (await response.json().catch(() => null)) as {
    message?: string;
    meta?: { errors?: Record<string, string[]> };
  } | null;

  const fields: Record<string, string[]> = {};
  const serverErrors = payloadJson?.meta?.errors;
  if (serverErrors && typeof serverErrors === "object") {
    for (const [key, messages] of Object.entries(serverErrors)) {
      if (Array.isArray(messages) && messages.length > 0) {
        fields[key] = messages.map(String);
      } else if (typeof messages === "string" && messages) {
        fields[key] = [messages];
      }
    }
  }

  const fallbackMessage =
    payloadJson?.message ||
    (response.status === 422
      ? "Data verifikasi tidak valid. Periksa kembali isianmu."
      : "Gagal mengirim verifikasi otomatis. Silakan coba lagi.");

  throw new ApiError(
    fallbackMessage,
    response.status,
    Object.keys(fields).length > 0 ? fields : undefined,
  );
}
