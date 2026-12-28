import { useEffect, useState } from "react";

import {
  dataUrlToFile,
  submitAutomatedKyc,
  submitFundraiserVerification,
} from "@/features/account/api/fundraiserApi";
import { AccountShell } from "@/features/account/components/AccountShell";
import { FundraiserBankStep } from "@/features/account/components/fundraiser/FundraiserBankStep";
import { FundraiserEmailOtpStep } from "@/features/account/components/fundraiser/FundraiserEmailOtpStep";
import { FundraiserFaceStep } from "@/features/account/components/fundraiser/FundraiserFaceStep";
import { FundraiserKtpStep } from "@/features/account/components/fundraiser/FundraiserKtpStep";
import { FundraiserPersonalDataStep } from "@/features/account/components/fundraiser/FundraiserPersonalDataStep";
import { FundraiserStepper } from "@/features/account/components/fundraiser/FundraiserStepper";
import { FundraiserSuccessStep } from "@/features/account/components/fundraiser/FundraiserSuccessStep";
import { FundraiserTermsStep } from "@/features/account/components/fundraiser/FundraiserTermsStep";
import type {
  FundraiserStep,
  FundraiserWizardState,
} from "@/features/account/types/fundraiser";
import { STORAGE_KEYS } from "@/shared/constants/storage";
import {
  formatError,
  getApiFieldErrors,
  getAuthToken,
} from "@/shared/lib/api-client";

function readPrefilledUser(): { email: string; fullName: string } {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.user);
    if (!raw) return { email: "", fullName: "" };

    const parsed = JSON.parse(raw) as {
      email?: unknown;
      name?: unknown;
      username?: unknown;
    } | null;

    if (!parsed || typeof parsed !== "object") {
      return { email: "", fullName: "" };
    }

    const email = typeof parsed.email === "string" ? parsed.email : "";
    const fullName =
      typeof parsed.name === "string"
        ? parsed.name
        : typeof parsed.username === "string"
          ? parsed.username
          : "";

    return { email, fullName };
  } catch {
    return { email: "", fullName: "" };
  }
}

function createInitialWizardState(): FundraiserWizardState {
  const prefilled = readPrefilledUser();

  return {
    agreedTerms: false,
    email: prefilled.email,
    emailVerified: false,
    ktpCaptured: false,
    ktpPreviewUrl: null,
    ktpFile: null,
    faceCaptured: false,
    facePreviewUrl: null,
    personalData: {
      fullName: prefilled.fullName,
      nik: "",
      birthPlaceDate: "",
      phone: "",
      address: "",
      gender: "",
    },
    bankData: {
      bankCode: "",
      bankName: "",
      accountNumber: "",
      accountHolderName: "",
      agreedDeclaration: false,
    },
  };
}

export function FundraiserRegistrationPage() {
  const [currentStep, setCurrentStep] = useState<FundraiserStep>(1);
  const [state, setState] = useState<FundraiserWizardState>(
    createInitialWizardState,
  );
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [kycSubmitting, setKycSubmitting] = useState(false);
  const [kycError, setKycError] = useState<string | null>(null);
  const [kycFieldErrors, setKycFieldErrors] = useState<Record<
    string,
    string
  >>({});

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [currentStep]);

  const handleStep4Next = async () => {
    if (kycSubmitting) return;
    setKycError(null);

    // Mode demo/offline tanpa token: lanjut langsung ke data diri.
    if (!getAuthToken()) {
      setCurrentStep(5);
      return;
    }

    setKycSubmitting(true);
    try {
      const ktpFile =
        state.ktpFile ??
        (state.ktpPreviewUrl
          ? await dataUrlToFile(state.ktpPreviewUrl, "ktp.jpg")
          : null);
      const selfieFile = state.facePreviewUrl
        ? await dataUrlToFile(state.facePreviewUrl, "selfie.jpg")
        : null;

      if (!ktpFile || !selfieFile) {
        throw new Error("Foto KTP dan selfie wajib diunggah terlebih dahulu.");
      }

      const extractedNik = await submitAutomatedKyc({ ktpFile, selfieFile });
      const nikDigits = extractedNik?.replace(/\D/g, "") ?? "";

      if (nikDigits.length === 16) {
        setState((prev) => ({
          ...prev,
          personalData: {
            ...prev.personalData,
            nik: nikDigits,
          },
        }));
      }
      setCurrentStep(5);
    } catch (err) {
      setKycError(formatError(err));
    } finally {
      setKycSubmitting(false);
    }
  };

  const handleStep6Submit = async () => {
    if (submitting) return;
    setSubmitting(true);
    setSubmitError(null);

    try {
      setKycFieldErrors({});
      await submitFundraiserVerification(state);
      setCurrentStep(7);
    } catch (err) {
      const fieldErrors = getApiFieldErrors(err);
      if (fieldErrors.nik) {
        // NIK tidak cocok dengan hasil verifikasi KTP → kembalikan pengguna
        // ke langkah data diri untuk memperbaiki NIK.
        setKycFieldErrors(fieldErrors);
        setSubmitError(null);
        setCurrentStep(5);
        return;
      }
      setKycFieldErrors({});
      // 422 KYC lainnya (wajah tidak terdeteksi/tidak cocok, dll.) atau 409
      // (duplikat/terkunci) → tampilkan pesan umum di langkah bank.
      setSubmitError(formatError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AccountShell showSidebar={false}>
      <div className="mx-auto max-w-[960px]">
        <div className="mb-7">
          <FundraiserStepper currentStep={currentStep} />
        </div>

        <div
          key={currentStep}
          className="animate-[rise_0.28s_ease-out_both] motion-reduce:animate-none"
        >
          {currentStep === 1 && (
            <FundraiserTermsStep
              agreed={state.agreedTerms}
              onAgreedChange={(agreedTerms) =>
                setState((prev) => ({ ...prev, agreedTerms }))
              }
              onNext={() => setCurrentStep(2)}
            />
          )}

          {currentStep === 2 && (
            <FundraiserEmailOtpStep
              email={state.email}
              emailVerified={state.emailVerified}
              onEmailChange={(email) =>
                setState((prev) => ({
                  ...prev,
                  email,
                  emailVerified: false,
                }))
              }
              onVerified={() => {
                setState((prev) => ({ ...prev, emailVerified: true }));
                setCurrentStep(3);
              }}
              onBack={() => setCurrentStep(1)}
            />
          )}

          {currentStep === 3 && (
            <FundraiserKtpStep
              captured={state.ktpCaptured}
              previewUrl={state.ktpPreviewUrl}
              onCapture={(ktpPreviewUrl, ktpFile) =>
                setState((prev) => ({
                  ...prev,
                  ktpCaptured: Boolean(ktpPreviewUrl),
                  ktpPreviewUrl,
                  ktpFile,
                }))
              }
              onBack={() => setCurrentStep(2)}
              onNext={() => setCurrentStep(4)}
            />
          )}

          {currentStep === 4 && (
            <FundraiserFaceStep
              captured={state.faceCaptured}
              previewUrl={state.facePreviewUrl}
              submitting={kycSubmitting}
              error={kycError}
              onCapture={(facePreviewUrl) => {
                if (kycError) setKycError(null);
                setState((prev) => ({
                  ...prev,
                  faceCaptured: Boolean(facePreviewUrl),
                  facePreviewUrl,
                }));
              }}
              onBack={() => setCurrentStep(3)}
              onNext={handleStep4Next}
            />
          )}

          {currentStep === 5 && (
            <FundraiserPersonalDataStep
              data={state.personalData}
              fieldErrors={kycFieldErrors}
              onChange={(personalData) => {
                setState((prev) => ({ ...prev, personalData }));
                if (Object.keys(kycFieldErrors).length > 0) {
                  setKycFieldErrors({});
                }
              }}
              onBack={() => setCurrentStep(4)}
              onNext={() => setCurrentStep(6)}
            />
          )}

          {currentStep === 6 && (
            <FundraiserBankStep
              data={state.bankData}
              submitting={submitting}
              error={submitError}
              onChange={(bankData) => {
                if (submitError) setSubmitError(null);
                setState((prev) => ({ ...prev, bankData }));
              }}
              onBack={() => setCurrentStep(5)}
              onSubmit={handleStep6Submit}
            />
          )}

          {currentStep === 7 && <FundraiserSuccessStep />}
        </div>
      </div>
    </AccountShell>
  );
}

export default FundraiserRegistrationPage;
