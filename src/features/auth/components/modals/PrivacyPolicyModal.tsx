import LegalModal from "@/features/auth/components/modals/LegalModal";
import {
  privacySections,
  privacyTitle,
} from "@/features/auth/data/privacy-policy";

interface PrivacyPolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAccept: () => void;
}

export default function PrivacyPolicyModal({
  isOpen,
  onClose,
  onAccept,
}: PrivacyPolicyModalProps) {
  return (
    <LegalModal
      isOpen={isOpen}
      onClose={onClose}
      onAccept={onAccept}
      title={privacyTitle}
      sections={privacySections}
      acceptLabel="Saya telah membaca dan menyetujui Syarat & Ketentuan Dondu."
    />
  );
}
