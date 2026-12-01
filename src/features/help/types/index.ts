import type { IconName } from "@/shared/types";

export type HelpCategoryId = "faq" | "panduan" | "kendala" | "kontak";

export interface HelpCategory {
  id: HelpCategoryId;
  title: string;
  description: string;
  icon: IconName;
  href: string;
}

export interface HelpFaq {
  id: string;
  category: Exclude<HelpCategoryId, "kontak">;
  question: string;
  answer: string;
  isPublished: boolean;
}