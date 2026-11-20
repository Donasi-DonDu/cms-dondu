import LegalModal from "@/features/auth/components/modals/LegalModal";
import {
  termsIntro,
  termsSections,
  termsTitle,
} from "@/features/auth/data/terms";

interface TermsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAccept: () => void;
}

export default function TermsModal({
  isOpen,
  onClose,
  onAccept,
}: TermsModalProps) {
  return (
    <LegalModal
      isOpen={isOpen}
      onClose={onClose}
      onAccept={onAccept}
      title={termsTitle}
      intro={termsIntro}
      sections={termsSections}
      acceptLabel="Saya telah membaca dan menyetujui Syarat & Ketentuan Dondu."
    />
  );
}
