export interface DonasiUangModalProps {
  open: boolean;
  onClose: () => void;
  onViewHistory?: () => void;
  campaignId?: string;
  campaignTitle?: string;
}

export type Step = 1 | 2 | 3;

export type PaymentMethodId =
  | "virtual-account"
  | "ewallet"
  | "qris"
  | "retail"
  | "paylater"
  | "direct-debit";

export interface PaymentLogo {
  alt: string;
  src: string;
}

export interface PaymentMethod {
  id: PaymentMethodId;
  name: string;
  logos: PaymentLogo[];
}

export interface ProviderOption {
  id: string;
  label: string;
  sublabel: string;
  logoSrc: string;
  actionText: string;
}

export interface CardFields {
  number: string;
  expiry: string;
  cvv: string;
  holder: string;
}
