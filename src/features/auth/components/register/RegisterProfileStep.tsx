import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";

import { AuthInput } from "@/features/auth/components/AuthInput";
import TermsModal from "@/features/auth/components/modals/TermsModal";
import PrivacyPolicyModal from "@/features/auth/components/modals/PrivacyPolicyModal";

type DocumentType = "terms" | "privacy" | null;

export interface RegisterProfileFormData {
  fullName: string;
  phone: string;
  password: string;
  confirmPassword: string;
}

interface RegisterProfileStepProps {
  submitting?: boolean;
  serverError?: string | null;
  onSave: (data: RegisterProfileFormData) => void;
}

export default function RegisterProfileStep({
  submitting = false,
  serverError = null,
  onSave,
}: RegisterProfileStepProps) {
  const [documentType, setDocumentType] = useState<DocumentType>(null);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [openedTerms, setOpenedTerms] = useState(false);
  const [error, setError] = useState("");

  const openDocument = (type: Exclude<DocumentType, null>) => {
    setDocumentType(type);

    if (type === "terms") setOpenedTerms(true);
  };

  const handleAcceptDocument = () => {
    setAcceptedTerms(true);
    setOpenedTerms(true);
    setDocumentType(null);
    setError("");
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!openedTerms) {
      setError("Silakan buka dan baca Syarat & Ketentuan terlebih dahulu.");
      return;
    }

    if (!acceptedTerms) {
      setError("Silakan setujui Syarat & Ketentuan Dondu.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Password dan konfirmasi password tidak sama.");
      return;
    }

    onSave({
      fullName: fullName.trim(),
      phone: phone.trim(),
      password,
      confirmPassword,
    });
  };

  return (
    <>
      {/* CARD HEADING */}
      <div className="mb-[clamp(10px,1.6vh,24px)]">
        <h2 className="text-[clamp(20px,1.46vw,28px)] font-semibold leading-tight tracking-[-0.5px] text-[#06865d]">
          Isi Datamu
        </h2>

        <p className="mt-[clamp(6px,0.65vw,12px)] text-[clamp(13px,0.78vw,15px)] leading-[1.65] text-[#171717]">
          Satu langkah lebih dekat! Lengkapi data dirimu untuk tergabung lebih
          dalam dengan dondu.
        </p>
      </div>

      {/* PROFILE FORM */}
      <form onSubmit={handleSubmit} className="space-y-[clamp(7px,1.7vh,18px)]">
        <AuthInput
          id="register-name"
          label="Nama Lengkap"
          placeholder="Masukkan Nama Lengkap"
          value={fullName}
          onChange={(event) => setFullName(event.target.value)}
          required
        />

        <AuthInput
          id="register-phone"
          label="Nomor Telepon"
          type="tel"
          placeholder="08xxxxxxxxxx"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          required
        />

        <AuthInput
          id="register-password"
          label="Password"
          type="password"
          autoComplete="new-password"
          placeholder="Buat password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />

        <AuthInput
          id="register-confirm-password"
          label="Konfirmasi Password"
          type="password"
          autoComplete="new-password"
          placeholder="Ulangi password"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          required
        />

        {/* TERMS AND PRIVACY */}
        <div className="pt-[2px]">
          <p className="text-[clamp(11px,0.63vw,12px)] leading-[1.45] text-[#999]">
            Dengan mendaftar, kamu menyetujui{" "}
            <button
              type="button"
              onClick={() => openDocument("terms")}
              className="font-semibold underline underline-offset-2 hover:text-[#06865d]"
            >
              Syarat &amp; Ketentuan
            </button>{" "}
            dan{" "}
            <button
              type="button"
              onClick={() => openDocument("privacy")}
              className="font-semibold underline underline-offset-2 hover:text-[#06865d]"
            >
              Kebijakan Privasi
            </button>{" "}
            Dondu
          </p>

          <label className="mt-[clamp(4px,0.7vh,9px)] flex cursor-pointer items-start gap-[8px]">
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(event) => setAcceptedTerms(event.target.checked)}
              className="mt-[2px] h-[14px] w-[14px] shrink-0 accent-[#06865d]"
            />

            <span className="text-[clamp(11px,0.63vw,12px)] leading-[1.45] text-[#999]">
              Saya telah membaca dan menyetujui Syarat & Ketentuan Dondu.
            </span>
          </label>

          <p className="mt-[clamp(4px,0.7vh,9px)] text-[clamp(11px,0.63vw,12px)] leading-[1.4] text-[#999]">
            Buka Syarat &amp; Ketentuan terlebih dahulu untuk melanjutkan.
          </p>
        </div>

        {/* ERROR MESSAGE */}
        {error || serverError ? (
          <p role="alert" className="text-[12px] leading-5 text-red-500">
            {error || serverError}
          </p>
        ) : null}

        {/* SUBMIT BUTTON */}
        <button
          type="submit"
          disabled={submitting}
          className="h-[clamp(36px,4.4vh,45px)] w-full rounded-[9px] bg-[#06865d] text-[clamp(12.5px,0.7vw,13px)] font-semibold text-white transition duration-200 hover:bg-[#05724f] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Menyimpan..." : "Simpan"}
        </button>
      </form>

      {/* LOGIN LINK */}
      <div className="mt-[clamp(10px,1.9vh,22px)] flex items-center justify-center gap-[8px] text-[clamp(11.5px,0.63vw,12px)]">
        <span className="text-[#171717]">Sudah Memiliki akun?</span>

        <Link
          to="/login"
          viewTransition
          className="font-semibold text-[#06865d] hover:underline"
        >
          Masuk
        </Link>
      </div>

      {/* FOOTER */}
      <p className="mt-[clamp(6px,1.2vh,14px)] text-center text-[clamp(10.5px,0.58vw,11px)] leading-[1.4] text-[#999]">
        Dengan mendaftar di Dondu, kamu menyetujui kebijakan privasi dan
        ketentuan layanan yang berlaku.
      </p>

      {/* DOCUMENT MODALS */}
      <TermsModal
        isOpen={documentType === "terms"}
        onClose={() => setDocumentType(null)}
        onAccept={handleAcceptDocument}
      />

      <PrivacyPolicyModal
        isOpen={documentType === "privacy"}
        onClose={() => setDocumentType(null)}
        onAccept={handleAcceptDocument}
      />
    </>
  );
}
