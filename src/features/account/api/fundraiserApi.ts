import { STORAGE_KEYS } from "@/shared/constants/storage";
import {
  ApiError,
  apiFetch,
  apiGet,
  apiPost,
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
    value === "pending_verification" ||
    value === "pending" ||
    value === "approved" ||
    value === "rejected"
  );
}

function normalizeRemoteStatus(
  value: unknown,
): FundraiserApplicationStatus | null {
  if (isValidStatus(value)) return value;
  // Nilai legacy: "under_review" dianggap setara dengan status pending.
  if (value === "under_review") return "pending";
  if (value === "revision_needed") return "rejected";
  return null;
}

function toStringValue(value: unknown): string | undefined {
  if (typeof value === "string" && value.trim()) return value.trim();
  return undefined;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function pickBoolean(
  value: unknown,
  fallback: boolean | undefined,
): boolean | undefined {
  if (typeof value === "boolean") return value;
  return fallback;
}

const INDONESIAN_MONTHS: Record<string, string> = {
  januari: "01",
  jan: "01",
  january: "01",
  februari: "02",
  feb: "02",
  february: "02",
  maret: "03",
  mar: "03",
  march: "03",
  april: "04",
  apr: "04",
  mei: "05",
  may: "05",
  juni: "06",
  jun: "06",
  june: "06",
  juli: "07",
  jul: "07",
  july: "07",
  agustus: "08",
  agu: "08",
  aug: "08",
  august: "08",
  september: "09",
  sep: "09",
  oktober: "10",
  okt: "10",
  oct: "10",
  october: "10",
  november: "11",
  nov: "11",
  desember: "12",
  des: "12",
  dec: "12",
  december: "12",
};

function parseBirthDate(raw: string): string {
  const trimmed = raw.trim();

  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (isoMatch) return trimmed;

  // Format "1 Januari 2000" / "1 Jan 2000".
  const dayFirstMatch = /^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/.exec(trimmed);
  if (dayFirstMatch) {
    const [, day, monthName, year] = dayFirstMatch;
    const month = INDONESIAN_MONTHS[monthName.toLowerCase()];
    if (month) {
      return `${year}-${month}-${day.padStart(2, "0")}`;
    }
  }

  return trimmed;
}

function parseBirthPlaceDate(value: string): {
  birthPlace: string;
  birthDate: string;
} {
  const trimmed = value.trim();
  const commaIndex = trimmed.indexOf(",");

  if (commaIndex > 0) {
    return {
      birthPlace: trimmed.slice(0, commaIndex).trim(),
      birthDate: parseBirthDate(trimmed.slice(commaIndex + 1)),
    };
  }

  // Fallback bila pengguna mengetik tanpa koma: "Jakarta 1 Januari 2000".
  const trailingDate = /(\d{1,2}\s+[A-Za-z]+\s+\d{4}|\d{4}-\d{2}-\d{2})$/.exec(
    trimmed,
  );
  if (trailingDate && trailingDate.index > 0) {
    return {
      birthPlace: trimmed
        .slice(0, trailingDate.index)
        .replace(/[,\s]+$/, "")
        .trim(),
      birthDate: parseBirthDate(trailingDate[1]),
    };
  }

  return { birthPlace: trimmed, birthDate: "" };
}

function mapGender(value: string): string {
  const normalized = value.trim().toLowerCase();
  if (
    normalized === "laki-laki" ||
    normalized === "laki laki" ||
    normalized === "pria" ||
    normalized === "male"
  ) {
    return "male";
  }
  if (
    normalized === "perempuan" ||
    normalized === "wanita" ||
    normalized === "female"
  ) {
    return "female";
  }
  return normalized;
}

export async function getFundraiserVerificationStatus(): Promise<FundraiserSubmissionSummary> {
  const localSummary = readStoredSubmission();
  const token = getAuthToken();

  if (!token) {
    return localSummary ?? DEFAULT_SUBMISSION_SUMMARY;
  }

  try {
    const response = await apiGet<
      ApiResponse<Record<string, unknown>> | Record<string, unknown>
    >("/fundraiser-verification/status", { token });
    const data =
      response && typeof response === "object" && "data" in response
        ? (response as ApiResponse<Record<string, unknown>>).data
        : response;
    const payload = asRecord(data);

    if (payload) {
      const application = asRecord(payload.application) ?? {};
      const checklist = asRecord(payload.checklist);
      const kyc = asRecord(payload.kyc);

      // `fundraiser_status` adalah status pengguna (mis. pending_verification),
      // sedangkan `status` adalah status application (pending/approved/rejected).
      const normalizedRemoteStatus =
        normalizeRemoteStatus(payload.fundraiser_status) ??
        normalizeRemoteStatus(application.fundraiser_status) ??
        normalizeRemoteStatus(payload.status) ??
        normalizeRemoteStatus(application.status);

      // Pertahankan status lokal yang terlanjur tersimpan bila server
      // mengembalikan "none" (mis. tepat setelah submit).
      const remoteStatus =
        normalizedRemoteStatus && normalizedRemoteStatus !== "none"
          ? normalizedRemoteStatus
          : (localSummary?.status ?? normalizedRemoteStatus ?? "none");

      const remoteTimestamp =
        payload.submitted_at ??
        application.submitted_at ??
        payload.created_at ??
        application.created_at;
      const formattedRemoteDate = remoteTimestamp
        ? formatIndonesianTimestamp(new Date(String(remoteTimestamp)))
        : undefined;

      const localSteps =
        localSummary?.steps ?? DEFAULT_SUBMISSION_SUMMARY.steps;
      const hasChecklist = checklist !== null;
      const steps = hasChecklist
        ? {
            emailVerified: Boolean(
              pickBoolean(checklist.email_verified, localSteps.emailVerified),
            ),
            ktpVerified: Boolean(
              pickBoolean(
                checklist.ktp_verified,
                localSteps.ktpVerified ||
                  Boolean(kyc?.face_detected_in_ktp && kyc?.face_matched),
              ),
            ),
            faceVerified: Boolean(
              pickBoolean(
                checklist.face_verified,
                localSteps.faceVerified ||
                  Boolean(kyc?.face_detected_in_selfie && kyc?.face_matched),
              ),
            ),
            personalDataVerified: Boolean(
              pickBoolean(
                checklist.personal_data_completed,
                localSteps.personalDataVerified,
              ),
            ),
            primaryAccountVerified: Boolean(
              pickBoolean(
                checklist.personal_data_completed,
                localSteps.primaryAccountVerified,
              ),
            ),
            bankAccountVerified: Boolean(
              pickBoolean(
                checklist.bank_account_completed,
                localSteps.bankAccountVerified,
              ),
            ),
          }
        : localSteps;

      const remoteSummary: FundraiserSubmissionSummary = {
        status: remoteStatus,
        registrationNumber:
          toStringValue(payload.application_number) ??
          toStringValue(application.application_number) ??
          toStringValue(payload.registrationNumber) ??
          toStringValue(payload.registration_number) ??
          toStringValue(application.registration_number) ??
          (payload.id !== undefined ? `PG-${payload.id}` : undefined) ??
          localSummary?.registrationNumber ??
          "",
        submittedAtLabel:
          toStringValue(payload.submittedAtLabel) ??
          formattedRemoteDate ??
          localSummary?.submittedAtLabel ??
          "",
        rejectionReason: toStringValue(
          payload.rejection_reason ??
            payload.admin_notes ??
            kyc?.kyc_notes ??
            payload.kyc_notes ??
            payload.revision_notes ??
            payload.notes,
        ),
        steps,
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

export async function submitFundraiserVerification(
  state: FundraiserWizardState,
): Promise<FundraiserSubmissionSummary> {
  const token = getAuthToken();
  const { birthPlace, birthDate } = parseBirthPlaceDate(
    state.personalData.birthPlaceDate,
  );

  const summary: FundraiserSubmissionSummary = {
    status: "pending_verification",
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
    const payload = await apiPost<
      ApiResponse<Record<string, unknown>> | Record<string, unknown>
    >(
      "/fundraiser-verification/submit",
      {
        full_name: state.personalData.fullName.trim(),
        nik: state.personalData.nik.trim(),
        birth_place: birthPlace,
        birth_date: birthDate,
        phone: state.personalData.phone.trim(),
        ktp_address: state.personalData.address.trim(),
        gender: mapGender(state.personalData.gender),
        bank_name: (
          state.bankData.bankName || state.bankData.bankCode
        ).trim(),
        bank_account_number: state.bankData.accountNumber.trim(),
        bank_account_holder: state.bankData.accountHolderName.trim(),
        agreed_terms: Boolean(
          state.agreedTerms && state.bankData.agreedDeclaration,
        ),
      },
      { token },
    );

    const data =
      payload && typeof payload === "object" && "data" in payload
        ? (payload as ApiResponse<Record<string, unknown>>).data
        : (payload as Record<string, unknown> | null);
    const application = asRecord(data);
    const remoteStatus = normalizeRemoteStatus(application?.status);

    const submittedAt =
      toStringValue(application?.submitted_at) ??
      toStringValue(application?.created_at);
    const parsedSubmittedAt = submittedAt ? new Date(submittedAt) : new Date();

    const remoteSummary: FundraiserSubmissionSummary = {
      ...summary,
      status:
        remoteStatus && remoteStatus !== "none"
          ? remoteStatus
          : "pending_verification",
      registrationNumber:
        toStringValue(application?.application_number) ??
        summary.registrationNumber,
      submittedAtLabel:
        submittedAt && !Number.isNaN(parsedSubmittedAt.getTime())
          ? formatIndonesianTimestamp(parsedSubmittedAt)
          : summary.submittedAtLabel,
    };

    writeStoredSubmission(remoteSummary);
    return remoteSummary;
  }

  // Mode demo/offline tanpa token: simpan ringkasan lokal.
  writeStoredSubmission(summary);
  return summary;
}

export function resetLocalFundraiserSubmission(): void {
  try {
    localStorage.removeItem(FUNDRAISER_SUBMISSION_STORAGE_KEY);
  } catch {
    // Abaikan error localStorage.
  }
}

// ── OTP email penggalang dana ──

export async function sendFundraiserOtp(): Promise<void> {
  await apiPost<ApiResponse<unknown> | unknown>(
    "/fundraiser-verification/send-otp",
    {},
    { token: getAuthToken() ?? undefined },
  );
}

export async function resendFundraiserOtp(): Promise<void> {
  await apiPost<ApiResponse<unknown> | unknown>(
    "/fundraiser-verification/resend-otp",
    {},
    { token: getAuthToken() ?? undefined },
  );
}

export async function verifyFundraiserOtp(otp: string): Promise<void> {
  await apiPost<ApiResponse<unknown> | unknown>(
    "/fundraiser-verification/verify-otp",
    { otp: otp.trim() },
    { token: getAuthToken() ?? undefined },
  );
}

// ── Submit KYC automated (multipart) ──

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
  ktpFile: File;
  selfieFile: File;
}

export async function submitAutomatedKyc(
  payload: AutomatedKycPayload,
): Promise<string | null> {
  // Cegah submit KYC ganda yang berbarengan dari tab/sesi yang sama;
  // backend menolak duplikat dengan 409/422.
  if (automatedKycInFlight) {
    return automatedKycInFlight;
  }

  const request = submitAutomatedKycRequest(payload).finally(() => {
    if (automatedKycInFlight === request) {
      automatedKycInFlight = null;
    }
  });

  automatedKycInFlight = request;
  return request;
}

let automatedKycInFlight: Promise<string | null> | null = null;

async function submitAutomatedKycRequest(
  payload: AutomatedKycPayload,
): Promise<string | null> {
  const formData = new FormData();
  formData.append("ktp_image", payload.ktpFile);
  formData.append("selfie_image", payload.selfieFile);

  const response = await apiFetch(
    "/fundraiser-verification/kyc",
    {
      method: "POST",
      body: formData,
    },
    { token: getAuthToken() },
  );

  if (response.ok) {
    const successPayload = (await response.json().catch(() => null)) as {
      data?: Record<string, unknown>;
      extracted_nik?: unknown;
    } | null;
    const rawExtractedNick =
      successPayload?.data?.extracted_nik ?? successPayload?.extracted_nik;
    if (
      typeof rawExtractedNick === "string" ||
      typeof rawExtractedNick === "number"
    ) {
      const extracted = String(rawExtractedNick).trim();
      return extracted || null;
    }
    return null;
  }

  const payloadJson = (await response.json().catch(() => null)) as {
    message?: string;
    data?: Record<string, unknown>;
    meta?: { errors?: Record<string, unknown>; extracted_nik?: unknown };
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

  // Bila server menyertakan NIK hasil ekstrak dokumen, tampilkan bersama
  // pesan error NIK agar pengguna tahu mana yang tidak cocok.
  const rawExtractedNik =
    payloadJson?.meta?.extracted_nik ??
    (payloadJson?.data
      ? (payloadJson.data as Record<string, unknown>).extracted_nik
      : undefined);
  const extractedNik =
    typeof rawExtractedNik === "string" || typeof rawExtractedNik === "number"
      ? String(rawExtractedNik).trim()
      : undefined;
  if (extractedNik && fields.nik && fields.nik.length > 0) {
    fields.nik = [`${fields.nik[0]} NIK terdeteksi dari dokumen: ${extractedNik}.`];
  }

  const fallbackMessage =
    payloadJson?.message ||
    (response.status === 422
      ? "Data verifikasi tidak valid. Periksa kembali isianmu."
      : response.status === 409
        ? "Pengajuan sudah sedang diproses. Tunggu proses selesai lalu periksa statusnya."
        : "Gagal mengirim verifikasi otomatis. Silakan coba lagi.");

  throw new ApiError(
    fallbackMessage,
    response.status,
    Object.keys(fields).length > 0 ? fields : undefined,
  );
}
