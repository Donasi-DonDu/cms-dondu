import type { IconName } from "@/shared/types";

export interface StartGuideStep {
  id: string;
  title: string;
  description: string;
  icon: IconName;
}

export interface DonationFlowStep {
  id: string;
  title: string;
  description: string;
  icon: IconName;
  highlighted?: boolean;
}
