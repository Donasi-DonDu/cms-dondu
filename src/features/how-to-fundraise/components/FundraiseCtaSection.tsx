import { useState } from "react";

import { ScrollReveal } from "@/shared/components/ui/ScrollReveal";

export function FundraiseCtaSection() {
  const [showNotice, setShowNotice] = useState(false);

  return (
    <section className="relative overflow-hidden pt-12 pb-16 sm:pt-16 sm:pb-24">
      {/* Foto lembut di sisi kiri memudar ke #FBFBFB seperti pada desain */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 hidden w-[55%] lg:block"
      >
        <img
          src="/how-to-donate/donasi-uang.jpg"
          alt=""
          loading="lazy"
          className="size-full object-cover object-left opacity-45"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(251,251,251,0.18)_0%,rgba(251,251,251,0.55)_48%,#fbfbfb_88%)]" />
        <div className="absolute inset-x-0 top-0 h-20 bg-linear-to-b from-shell to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-shell to-transparent" />
      </div>

      <div className="container-x relative">
        <ScrollReveal direction="scale">
          <div className="fundraise-cta-surface relative overflow-hidden rounded-[26px] px-7 py-10 sm:px-12 sm:py-14 lg:px-16 lg:py-16">
            <div
              aria-hidden="true"
              className="fundraise-float-slow pointer-events-none absolute -top-24 -right-16 size-[20rem] rounded-full bg-white/10"
            />

            <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-xl">
                <h2 className="text-[24px] leading-tight font-bold text-white italic sm:text-[30px] lg:text-[34px]">
                  Punya kebutuhan yang ingin dibantu?
                </h2>
                <p className="mt-3.5 text-[12.5px] leading-relaxed text-white/90 sm:text-[13.5px]">
                  Sampaikan kebutuhanmu melalui Dondu dan mulai proses penggalangan
                  dana setelah akunmu berhasil diverifikasi.
                </p>

                {showNotice ? (
                  <p
                    role="status"
                    className="mt-4 inline-flex rounded-xl bg-white/15 px-4 py-2 text-[12px] font-medium text-white backdrop-blur-xs"
                  >
                    Fitur pengajuan penggalangan dana sedang dalam pengembangan dan akan segera hadir.
                  </p>
                ) : null}
              </div>

              <button
                type="button"
                onClick={() => setShowNotice(true)}
                className="group inline-flex h-[48px] shrink-0 items-center gap-2.5 rounded-full bg-white px-7 text-[13.5px] font-semibold text-brand-600 shadow-card transition duration-300 hover:-translate-y-0.5 hover:bg-brand-50 hover:shadow-lift active:scale-[0.98] sm:h-[52px] sm:px-8 sm:text-[14px]"
              >
                <img
                  src="/images/dondu-icon.svg"
                  alt=""
                  className="size-4 object-contain transition-transform duration-300 group-hover:scale-110 group-hover:rotate-12"
                />
                Buka Penggalangan
              </button>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
