import { useEffect, useState } from "react";

import { submitFundraiserVerification } from "@/features/account/api/fundraiserApi";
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
import { formatError } from "@/shared/lib/api-client";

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

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [currentStep]);

  const handleStep6Submit = async () => {
    if (submitting) return;
    setSubmitting(true);
    setSubmitError(null);

    try {
      await submitFundraiserVerification(state);
      setCurrentStep(7);
    } catch (err) {
      // 422 KYC membawa pesan per-field (wajah tidak terdeteksi/tidak cocok, dll.).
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
              onCapture={(facePreviewUrl) =>
                setState((prev) => ({
                  ...prev,
                  faceCaptured: Boolean(facePreviewUrl),
                  facePreviewUrl,
                }))
              }
              onBack={() => setCurrentStep(3)}
              onNext={() => setCurrentStep(5)}
            />
          )}

          {currentStep === 5 && (
            <FundraiserPersonalDataStep
              data={state.personalData}
              onChange={(personalData) =>
                setState((prev) => ({ ...prev, personalData }))
              }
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
