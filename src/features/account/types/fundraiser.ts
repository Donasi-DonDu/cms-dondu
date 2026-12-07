export type FundraiserStep = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type FundraiserApplicationStatus =
  | "none"
  | "pending"
  | "approved"
  | "rejected";

export interface FundraiserPersonalData {
  fullName: string;
  nik: string;
  birthPlaceDate: string;
  phone: string;
  address: string;
  gender: string;
}

export interface FundraiserBankData {
  bankCode: string;
  bankName: string;
  accountNumber: string;
  accountHolderName: string;
  agreedDeclaration: boolean;
}

export interface FundraiserWizardState {
  agreedTerms: boolean;
  email: string;
  emailVerified: boolean;
  ktpCaptured: boolean;
  ktpPreviewUrl: string | null;
  ktpFile: File | null;
  faceCaptured: boolean;
  facePreviewUrl: string | null;
  personalData: FundraiserPersonalData;
  bankData: FundraiserBankData;
}

export interface FundraiserSubmissionSummary {
  status: FundraiserApplicationStatus;
  registrationNumber: string;
  submittedAtLabel: string;
  /** Alasan penolakan / catatan revisi dari server (status `rejected`). */
  rejectionReason?: string;
  steps: {
    emailVerified: boolean;
    ktpVerified: boolean;
    faceVerified: boolean;
    personalDataVerified: boolean;
    primaryAccountVerified: boolean;
    bankAccountVerified: boolean;
  };
  personalData?: Partial<FundraiserPersonalData>;
  bankData?: Partial<FundraiserBankData>;
}
