import { LegalPage } from "@/features/landing/components/LegalPage";
import { TERMS_INTRO, TERMS_SECTIONS } from "@/features/landing/data/terms";

export default function TermsPage() {
  return (
    <LegalPage
      title="Syarat & Ketentuan"
      description="Ketentuan yang mengatur penggunaan layanan Dondu oleh setiap pengguna."
      intro={TERMS_INTRO}
      sections={TERMS_SECTIONS}
    />
  );
}
