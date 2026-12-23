import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { getFundraiserVerificationStatus } from "@/features/account/api/fundraiserApi";
import { AccountShell } from "@/features/account/components/AccountShell";
import { FundraiserStatusView } from "@/features/account/components/fundraiser/FundraiserStatusView";
import type { FundraiserSubmissionSummary } from "@/features/account/types/fundraiser";

const EMPTY_SUBMISSION_SUMMARY: FundraiserSubmissionSummary = {
  status: "none",
  registrationNumber: "",
  submittedAtLabel: "",
  steps: {
    emailVerified: false,
    ktpVerified: false,
    faceVerified: false,
    personalDataVerified: false,
    primaryAccountVerified: false,
    bankAccountVerified: false,
  },
};

export function FundraiserApplicationPage() {
  const navigate = useNavigate();
  const [summary, setSummary] = useState<FundraiserSubmissionSummary | null>(
    null,
  );

  useEffect(() => {
    let active = true;

    getFundraiserVerificationStatus()
      .then((result) => {
        if (active) setSummary(result);
      })
      .catch(() => {
        if (active) setSummary(EMPTY_SUBMISSION_SUMMARY);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleStartRegistration = () => {
    navigate("/pengajuan-penggalang-dana/pendaftaran");
  };

  return (
    <AccountShell activeTab="fundraiser">
      {summary === null ? (
        <div
          aria-busy="true"
          aria-label="Memuat status pengajuan penggalang dana"
          className="space-y-5 motion-safe:animate-pulse"
        >
          <div className="space-y-2">
            <div className="h-6 w-72 max-w-full rounded-md bg-black/10" />
            <div className="h-4 w-96 max-w-full rounded-md bg-black/[0.07]" />
          </div>
          <div className="h-20 w-full rounded-[12px] border border-black/10 bg-black/[0.03]" />
          <div className="h-56 w-full rounded-[12px] border border-black/10 bg-black/[0.03]" />
        </div>
      ) : summary.status !== "none" ? (
        <FundraiserStatusView summary={summary} />
      ) : (
        <div>
          <h2 className="text-[18px] font-semibold text-black">
            Menjadi Penggalang Donasi
          </h2>
          <p className="mt-1 text-[14px] text-black/80">
            Lengkapi persyaratan berikut untuk mengajukan diri sebagai Penggalang
            Donasi.
          </p>

          <div className="my-6 flex flex-col items-center justify-center border-t border-b border-line py-8">
            <div className="mb-4 flex size-14 items-center justify-center rounded-full bg-brand-50 text-brand-600 shadow-2xs">
              ✓
            </div>
            <h3 className="text-[16px] font-bold text-ink">
              Siapkan akunmu terlebih dahulu
            </h3>
            <p className="mt-1 max-w-md text-center text-[12.5px] text-muted">
              Untuk menjadi Penggalang Donasi, kamu perlu melengkapi beberapa
              informasi dan melakukan verifikasi identitas. Proses ini dilakukan
              untuk memastikan keamanan dan keabsahan setiap Penggalang Donasi di
              Dondu.
            </p>
          </div>

          <div className="mb-8">
            <h4 className="mb-4 text-[13.5px] font-bold text-ink">
              Yang perlu untuk dipersiapkan
            </h4>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="flex items-start gap-3 rounded-xl border border-line bg-white p-4">
                <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-[11px] font-bold text-brand-600">
                  ✓
                </div>
                <div>
                  <h5 className="text-[12.5px] font-bold text-ink">
                    Email Aktif
                  </h5>
                  <p className="mt-0.5 text-[11.5px] text-muted">
                    Digunakan untuk proses verifikasi akun.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-xl border border-line bg-white p-4">
                <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-[11px] font-bold text-brand-600">
                  ✓
                </div>
                <div>
                  <h5 className="text-[12.5px] font-bold text-ink">
                    Identitas Diri
                  </h5>
                  <p className="mt-0.5 text-[11.5px] text-muted">
                    Siapkan KTP yang masih berlaku dan dapat dibaca dengan jelas.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-xl border border-line bg-white p-4">
                <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-[11px] font-bold text-brand-600">
                  ✓
                </div>
                <div>
                  <h5 className="text-[12.5px] font-bold text-ink">
                    Verifikasi Wajah
                  </h5>
                  <p className="mt-0.5 text-[11.5px] text-muted">
                    Wajah akan diverifikasi untuk mencocokkan identitas.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-xl border border-line bg-white p-4">
                <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-[11px] font-bold text-brand-600">
                  ✓
                </div>
                <div>
                  <h5 className="text-[12.5px] font-bold text-ink">
                    Rekening Bank
                  </h5>
                  <p className="mt-0.5 text-[11.5px] text-muted">
                    Gunakan rekening bank atas nama sendiri.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center pt-2">
            <span className="mb-3 text-[11.5px] text-muted">
              Sudah menyiapkan persyaratan di atas?
            </span>
            <button
              type="button"
              onClick={handleStartRegistration}
              className="rounded-xl bg-brand-600 px-8 py-3 text-[13px] font-bold text-white shadow-sm transition-colors hover:bg-brand-700"
            >
              Ajukan Menjadi Penggalang Donasi
            </button>
            <span className="mt-2 text-[10.5px] text-muted">
              Proses pengajuan akan dilakukan secara bertahap.
            </span>
          </div>
        </div>
      )}
    </AccountShell>
  );
}

export default FundraiserApplicationPage;
