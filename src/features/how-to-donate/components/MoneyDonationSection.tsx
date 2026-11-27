import { DonationFlowTimeline } from "@/features/how-to-donate/components/DonationFlowTimeline";
import { ScrollReveal } from "@/features/how-to-donate/components/ScrollReveal";
import { MONEY_FLOW_STEPS } from "@/features/how-to-donate/data/howToDonate";

export function MoneyDonationSection() {
  return (
    <section
      id="donasi-uang"
      className="relative scroll-mt-24 overflow-hidden bg-shell py-14 sm:py-20"
      aria-labelledby="donasi-uang-title"
    >
      {/* Foto latar di sisi kiri memudar mulus ke #FBFBFB */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 hidden w-[66%] lg:block"
      >
        <img
          src="/how-to-donate/donasi-uang.jpg"
          alt=""
          loading="lazy"
          className="size-full object-cover object-center opacity-85"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(251,251,251,0.04)_0%,rgba(251,251,251,0.38)_50%,rgba(251,251,251,0.95)_84%,#fbfbfb_100%)]" />
        <div className="absolute inset-x-0 top-0 h-36 bg-linear-to-b from-shell to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-36 bg-linear-to-t from-shell to-transparent" />
      </div>

      <div className="container-x relative">
        <div className="lg:ml-auto lg:w-[54%] lg:max-w-[600px]">
          <div className="mb-6 overflow-hidden rounded-2xl border border-line/70 lg:hidden">
            <img
              src="/how-to-donate/donasi-uang.jpg"
              alt="Ilustrasi donasi uang dimasukkan ke kotak donasi"
              loading="lazy"
              className="h-48 w-full object-cover sm:h-60"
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
