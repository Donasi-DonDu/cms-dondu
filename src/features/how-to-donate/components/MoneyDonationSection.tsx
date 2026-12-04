import { DonationFlowTimeline } from "@/features/how-to-donate/components/DonationFlowTimeline";
import { ScrollReveal } from "@/shared/components/ui/ScrollReveal";
import { MONEY_FLOW_STEPS } from "@/features/how-to-donate/data/howToDonate";

export function MoneyDonationSection() {
  return (
    <section
      id="donasi-uang"
      className="relative scroll-mt-24 overflow-hidden py-14 sm:py-20"
      aria-labelledby="donasi-uang-title"
    >
      {/* Foto latar di sisi kiri memudar lembut ke putih/transparan menyatu dengan section */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 hidden w-[66%] overflow-hidden lg:block"
        style={{
          WebkitMaskImage:
            "linear-gradient(to bottom, transparent 0%, black 26%, black 74%, transparent 100%)",
          maskImage:
            "linear-gradient(to bottom, transparent 0%, black 26%, black 74%, transparent 100%)",
        }}
      >
        <div
          className="size-full"
          style={{
            WebkitMaskImage:
              "linear-gradient(to right, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.48) 44%, rgba(0,0,0,0.08) 76%, transparent 96%)",
            maskImage:
              "linear-gradient(to right, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.48) 44%, rgba(0,0,0,0.08) 76%, transparent 96%)",
          }}
        >
          <img
            src="/how-to-donate/donasi-uang.jpg"
            alt=""
            loading="lazy"
            className="size-full -translate-x-[16%] -translate-y-[2%] scale-[1.45] object-cover object-center opacity-50"
          />
        </div>
      </div>

      <div className="container-x relative">
        <div className="lg:ml-auto lg:w-[54%] lg:max-w-[600px]">
          <div className="relative mb-6 overflow-hidden rounded-2xl border border-line/60 lg:hidden">
            <img
              src="/how-to-donate/donasi-uang.jpg"
              alt="Ilustrasi tangan menyerahkan donasi uang ke kotak donasi"
              loading="lazy"
              className="h-48 w-full scale-[1.28] object-cover object-[58%_48%] opacity-75 sm:h-60"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(251,251,251,0.12)_0%,rgba(251,251,251,0.45)_65%,#fbfbfb_100%)]"
            />
          </div>

          <ScrollReveal direction="up">
            <h2
              id="donasi-uang-title"
              className="text-[24px] leading-tight font-semibold text-brand-500 sm:text-[28px] lg:text-[32px]"
            >
              Donasi Uang
            </h2>
            <p className="mt-2 text-[13px] text-ink/85 italic sm:text-[14.5px]">
              Berikan bantuan dalam bentuk dana untuk mendukung kebutuhan campaign.
            </p>
          </ScrollReveal>

          <DonationFlowTimeline
            steps={MONEY_FLOW_STEPS}
            ariaLabel="Alur langkah donasi uang"
          />
        </div>
      </div>
    </section>
  );
}
