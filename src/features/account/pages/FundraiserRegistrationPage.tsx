import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import { AccountShell } from "@/features/account/components/AccountShell";
import {
  FUNDRAISER_TERMS_INTRO,
  FUNDRAISER_TERMS_SECTIONS,
  FUNDRAISER_TERMS_TITLE,
} from "@/features/account/data/fundraiserTerms";
import { Icon } from "@/shared/components/ui/Icon";

export function FundraiserRegistrationPage() {
  const [agreed, setAgreed] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const termsScrollRef = useRef<HTMLDivElement>(null);

  const updateScrollProgress = useCallback(() => {
    const el = termsScrollRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    if (maxScroll <= 0) {
      setScrollProgress(100);
      return;
    }
    const ratio = Math.min(1, Math.max(0, el.scrollTop / maxScroll));
    setScrollProgress(Number((ratio * 100).toFixed(1)));
  }, []);

  useEffect(() => {
    updateScrollProgress();
    window.addEventListener("resize", updateScrollProgress);
    return () => window.removeEventListener("resize", updateScrollProgress);
  }, [updateScrollProgress]);

  const handleContinue = () => {
    if (!agreed) return;
    setSubmitted(true);
  };

  return (
    <AccountShell showSidebar={false}>
      <div className="mx-auto max-w-[960px]">
        <h1 className="text-[18px] font-semibold text-black sm:text-[20px]">
          Syarat &amp; Ketentuan Menjadi Penggalang Donasi
        </h1>
        <p className="mt-1 text-[13.5px] text-black/75 sm:text-[14px]">
          Baca seluruh ketentuan berikut sebelum melanjutkan proses pengajuan
        </p>

        <div className="relative mt-5 overflow-hidden rounded-[10px] border border-black/35 bg-white">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[3px] bg-black/[0.06]"
          >
            <div
              className="h-full bg-[#06865D] transition-[width] duration-150 ease-out"
              style={{ width: `${scrollProgress}%` }}
            />
          </div>

          <div
            ref={termsScrollRef}
            onScroll={updateScrollProgress}
            tabIndex={0}
            aria-label="Dokumen Syarat dan Ketentuan Menjadi Penggalang Dana"
            className="account-terms-scroll h-[430px] overflow-y-auto p-6 text-black sm:p-8"
          >
            <h2 className="text-[18px] font-bold leading-[1.4] text-black sm:text-[20px]">
              {FUNDRAISER_TERMS_TITLE}
            </h2>
            <p className="mt-3 text-[14px] leading-[1.75] text-black/85 sm:text-[15px]">
              {FUNDRAISER_TERMS_INTRO}
            </p>

            <div className="mt-6 space-y-6">
              {FUNDRAISER_TERMS_SECTIONS.map((section) => (
                <section key={section.id}>
                  <h3 className="text-[15px] font-semibold leading-[1.5] text-black sm:text-[16px]">
                    {section.heading}
                  </h3>

                  {section.intro ? (
                    <p className="mt-2 text-[14px] leading-[1.75] text-black/85 sm:text-[15px]">
                      {section.intro}
                    </p>
                  ) : null}

                  {section.bullets && section.bullets.length > 0 ? (
                    <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[14px] leading-[1.75] text-black/85 sm:text-[15px]">
                      {section.bullets.map((bullet, idx) => (
                        <li key={idx}>{bullet}</li>
                      ))}
                    </ul>
                  ) : null}

                  {section.closing ? (
                    <p className="mt-2.5 text-[14px] leading-[1.75] text-black/85 sm:text-[15px]">
                      {section.closing}
                    </p>
                  ) : null}
                </section>
              ))}
            </div>
          </div>
        </div>

        <div
          className={[
            "mt-5 rounded-[10px] border px-5 py-4 transition-all duration-250 ease-out",
            agreed
              ? "border-brand-500/55 bg-[#edf9f6]/40 shadow-[0_10px_24px_-18px_rgba(6,134,93,0.45)]"
              : "border-black/35 bg-white hover:border-brand-500/60",
          ].join(" ")}
        >
          <label className="flex cursor-pointer items-start gap-3.5 text-[13px] leading-relaxed text-black/85 sm:text-[14px]">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(event) => {
                setAgreed(event.target.checked);
                if (!event.target.checked) {
                  setSubmitted(false);
                }
              }}
              className={[
                "mt-0.5 size-5 shrink-0 cursor-pointer rounded accent-[#06865d] transition-transform duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] active:scale-90",
                agreed ? "scale-105" : "scale-100",
              ].join(" ")}
            />
            <span>
              Saya telah membaca, memahami, dan menyetujui Syarat &amp; Ketentuan
              Menjadi Penggalang Dana serta menyatakan bahwa seluruh data yang
              saya berikan adalah benar dan dapat dipertanggungjawabkan.
            </span>
          </label>
        </div>

        {submitted ? (
          <div
            role="status"
            aria-live="polite"
            className="mt-5 flex items-start gap-3 rounded-[10px] border border-brand-500/35 bg-[#edf9f6] px-5 py-4 text-[13.5px] leading-relaxed text-brand-800 animate-[rise_0.35s_ease-out_both] motion-reduce:animate-none sm:text-[14px]"
          >
            <Icon
              name="check-circle"
              size={20}
              className="mt-0.5 shrink-0 text-brand-500"
            />
            <p>
              Pengajuan verifikasi telah dicatat. Tim Dondu akan memandu tahap
              verifikasi identitas berikutnya.
            </p>
          </div>
        ) : null}

        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Link
            to="/pengajuan-penggalang-dana"
            className="inline-flex h-[46px] items-center justify-center rounded-[10px] bg-brand-500 px-8 text-[14px] font-medium text-white transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-brand-600 hover:shadow-md active:scale-[0.98]"
          >
            Kembali
          </Link>

          <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:gap-4">
            <span
              className={
                agreed
                  ? "text-center text-[13px] font-medium text-brand-500 transition-colors duration-250 sm:text-right"
                  : "text-center text-[13px] text-black/55 transition-colors duration-250 sm:text-right"
              }
            >
              {agreed
                ? "Siap untuk melanjutkan verifikasi"
                : "Centang persetujuan untuk melanjutkan"}
            </span>

            <button
              type="button"
              disabled={!agreed}
              onClick={handleContinue}
              className={[
                "inline-flex h-[46px] items-center justify-center rounded-[10px] px-7 text-[14px] font-semibold transition-all duration-250 ease-out",
                agreed
                  ? "cursor-pointer bg-[#06865D] text-white shadow-sm hover:-translate-y-0.5 hover:bg-brand-600 hover:shadow-md active:scale-[0.98]"
                  : "cursor-not-allowed bg-[#c7ccc9] text-white",
              ].join(" ")}
            >
              Lanjutkan Verifikasi
            </button>
          </div>
        </div>
      </div>
    </AccountShell>
  );
}

export default FundraiserRegistrationPage;
