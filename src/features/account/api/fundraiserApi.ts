import { STORAGE_KEYS } from "@/shared/constants/storage";
import {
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
    const response = await apiGet<
      | ApiResponse<
          Partial<FundraiserSubmissionSummary> & {
            id?: string | number;
            registration_number?: string;
            submitted_at?: string;
            created_at?: string;
          }
        >
      | (Partial<FundraiserSubmissionSummary> & {
          id?: string | number;
          registration_number?: string;
          submitted_at?: string;
          created_at?: string;
        })
    >("/fundraiser-verification/status", { token });

    const payload =
      response && typeof response === "object" && "data" in response
        ? response.data
        : response;

    if (payload && typeof payload === "object") {
      const remoteStatus =
        normalizeRemoteStatus(payload.status) ??
        localSummary?.status ??
        "none";

      const remoteTimestamp = payload.submitted_at ?? payload.created_at;
      const formattedRemoteDate = remoteTimestamp
        ? formatIndonesianTimestamp(new Date(remoteTimestamp))
        : undefined;

      const merged: FundraiserSubmissionSummary = {
        status: remoteStatus,
        registrationNumber:
          payload.registrationNumber ??
          payload.registration_number ??
          (payload.id !== undefined ? `PG-${payload.id}` : undefined) ??
          localSummary?.registrationNumber ??
          "",
        submittedAtLabel:
          payload.submittedAtLabel ??
          formattedRemoteDate ??
          localSummary?.submittedAtLabel ??
          "",
        steps: {
          ...DEFAULT_SUBMISSION_SUMMARY.steps,
          ...(localSummary?.steps ?? {}),
          ...(payload.steps ?? {}),
        },
        personalData: payload.personalData ?? localSummary?.personalData,
        bankData: payload.bankData ?? localSummary?.bankData,
      };

      if (merged.status !== "none") {
        writeStoredSubmission(merged);
      }

      return merged;
    }
  } catch {
    // Fallback ke penyimpanan lokal bila backend belum tersedia / 401 / 404.
  }

  return localSummary ?? DEFAULT_SUBMISSION_SUMMARY;
}

/**
 * Mengirim pengajuan verifikasi penggalang dana ke backend (jika token tersedia)
 * dan selalu menyimpan ringkasan status `pending` ke localStorage.
 */
export async function submitFundraiserVerification(
  state: FundraiserWizardState,
): Promise<FundraiserSubmissionSummary> {
  const token = getAuthToken();
  let ktpImagePath: string | undefined;

  if (token && state.ktpFile) {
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
