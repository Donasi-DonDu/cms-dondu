import { LegalPage } from "@/features/landing/components/LegalPage";
import {
  PRIVACY_INTRO,
  PRIVACY_SECTIONS,
} from "@/features/landing/data/privacy";

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Kebijakan Privasi"
      description="Kebijakan mengenai pengumpulan, penggunaan, penyimpanan, dan perlindungan data pengguna Dondu."
      intro={PRIVACY_INTRO}
      sections={PRIVACY_SECTIONS}
    />
  );
}
