import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  getFundraiserVerificationStatus,
  resetLocalFundraiserSubmission,
} from "@/features/account/api/fundraiserApi";
import { AccountShell } from "@/features/account/components/AccountShell";
import { FundraiserStatusView } from "@/features/account/components/fundraiser/FundraiserStatusView";
import { FUNDRAISER_CHECKLIST_ITEMS } from "@/features/account/data/fundraiserTerms";
import type { FundraiserSubmissionSummary } from "@/features/account/types/fundraiser";
import { Icon } from "@/shared/components/ui/Icon";
import { ScrollReveal } from "@/shared/components/ui/ScrollReveal";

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
  const [summary, setSummary] = useState<FundraiserSubmissionSummary | null>(
    null,
  );

  useEffect(() => {
    let active = true;

    getFundraiserVerificationStatus()
      .then((result) => {
        if (active) {
          setSummary(result);
        }
      })
      .catch(() => {
        if (active) {
          setSummary(EMPTY_SUBMISSION_SUMMARY);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const handleResetDemo = () => {
    resetLocalFundraiserSubmission();
    setSummary(EMPTY_SUBMISSION_SUMMARY);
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
            <div className="h-6 w-64 rounded-md bg-black/10" />
            <div className="h-4 w-96 max-w-full rounded-md bg-black/[0.07]" />
          </div>
          <div className="h-20 w-full rounded-[12px] border border-black/10 bg-black/[0.03]" />
          <div className="h-44 w-full rounded-[12px] border border-black/10 bg-black/[0.03]" />
        </div>
      ) : summary.status !== "none" ? (
        <FundraiserStatusView
          summary={summary}
          onResetDemo={handleResetDemo}
        />
      ) : (
        <div>
        <h2 className="text-[18px] font-semibold text-black">
          Menjadi Penggalang Dana
        </h2>
        <p className="mt-1 text-[14px] text-black/80">
          Lengkapi persyaratan berikut untuk mengajukan diri sebagai Penggalang
          Dana.
        </p>

        <div className="mx-auto mt-8 flex max-w-2xl flex-col items-center text-center">
          <div className="group/hero relative inline-flex size-[72px] items-center justify-center rounded-full bg-[#edf9f6] ring-1 ring-brand-500/15 transition-transform duration-300 ease-out hover:scale-105">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -inset-1.5 rounded-full bg-[#edf9f6]/80 ring-1 ring-brand-500/20 motion-safe:animate-pulse"
            />
            <Icon
              name="progress-check"
              size={42}
              className="relative text-brand-500 transition-transform duration-300 ease-out group-hover/hero:scale-105"
            />
          </div>
          <h3 className="mt-3 text-[16px] font-semibold text-brand-500 sm:text-[18px]">
            Siapkan akunmu terlebih dahulu
          </h3>
          <p className="mt-2.5 text-[13px] leading-relaxed text-black/75 sm:text-[14px]">
            Untuk menjadi Penggalang Dana, kamu perlu melengkapi beberapa
            informasi dan melakukan verifikasi identitas. Proses ini dilakukan
            untuk memastikan keamanan dan keabsahan setiap Penggalang Dana di
            Dondu.
          </p>
        </div>

        <hr className="my-8 border-t border-black/20" />

        <section aria-labelledby="checklist-persiapan-heading">
          <h3
            id="checklist-persiapan-heading"
            className="text-[15px] font-semibold text-black"
          >
            Yang perlu untuk dipersiapkan
          </h3>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {FUNDRAISER_CHECKLIST_ITEMS.map((item) => (
              <div
                key={item.id}
                className="group flex items-center gap-4 rounded-[10px] border border-black/35 bg-white px-5 py-4 transition-all duration-250 ease-out hover:-translate-y-1 hover:border-brand-500/60 hover:shadow-[0_12px_26px_-14px_rgba(6,134,93,0.35)]"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#edf9f6] transition-transform duration-250 ease-out group-hover:scale-110">
                  <Icon
                    name="check-circle"
                    size={21}
                    className="text-brand-500 transition-transform duration-250 ease-out group-hover:scale-105"
                  />
                </span>
                <div className="min-w-0">
                  <p className="text-[14px] font-medium text-black">
                    {item.title}
                  </p>
                  <p className="mt-1 text-[12px] leading-snug text-black/55">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <ScrollReveal direction="up" delayMs={60}>
          <div className="mt-9 flex flex-col items-center text-center">
            <p className="text-[13px] text-black/75">
              Sudah menyiapkan persyaratan di atas?
            </p>
            <Link
              to="/pengajuan-penggalang-dana/pendaftaran"
              className="group mt-3 inline-flex h-[45px] w-full max-w-[387px] items-center justify-center gap-2 rounded-[10px] bg-brand-500 px-6 text-[14px] font-semibold text-white transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-brand-600 hover:shadow-lg active:scale-[0.98]"
            >
              <span>Ajukan Menjadi Penggalang Donasi</span>
              <Icon
                name="arrow-right"
                size={17}
                className="transition-transform duration-200 ease-out group-hover:translate-x-1"
              />
            </Link>
            <p className="mt-2.5 text-[12px] text-black/50">
              Proses pengajuan akan dilakukan secara bertahap.
            </p>
          </div>
        </ScrollReveal>
        </div>
      )}
    </AccountShell>
  );
}

export default FundraiserApplicationPage;
