export interface FundraiseStepItem {
  id: string;
  title: string;
  description: string;
}

export interface FundraiseProcessStep {
  id: string;
  label: string;
  highlighted?: boolean;
}

export interface PreparationChecklist {
  id: string;
  title: string;
  intro: string;
  items: string[];
}
