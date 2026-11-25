import type { LandingIconName } from "@/features/landing/types";

export interface StartGuideStep {
  id: string;
  title: string;
  description: string;
  icon: LandingIconName;
}

export interface DonationFlowStep {
  id: string;
  title: string;
  description: string;
  icon: LandingIconName;
  highlighted?: boolean;
}
