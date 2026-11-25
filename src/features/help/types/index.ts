import type { LandingIconName } from "@/features/landing/types";

export type HelpCategoryId = "faq" | "panduan" | "kendala" | "kontak";

export interface HelpCategory {
  id: HelpCategoryId;
  title: string;
  description: string;
  icon: LandingIconName;
  href: string;
}

export interface HelpFaq {
  id: string;
  category: Exclude<HelpCategoryId, "kontak">;
  question: string;
  answer: string;
  isPublished: boolean;
}