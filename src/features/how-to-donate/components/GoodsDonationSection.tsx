import { DonationFlowTimeline } from "@/features/how-to-donate/components/DonationFlowTimeline";
import { ScrollReveal } from "@/features/how-to-donate/components/ScrollReveal";
import { GOODS_FLOW_STEPS } from "@/features/how-to-donate/data/howToDonate";

export function GoodsDonationSection() {
  return (
    <section
      id="donasi-barang"
      className="relative scroll-mt-24 overflow-hidden bg-shell py-14 sm:py-20"
      aria-labelledby="donasi-barang-title"
    >
      {/* Foto latar di sisi kanan memudar mulus ke #FBFBFB */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 hidden w-[68%] lg:block"
      >
        <img
          src="/how-to-donate/donasi-barang.jpg"
          alt=""
          loading="lazy"
          className="size-full object-cover object-right opacity-85"
        />
        <div className="absolute inset-0 bg-[linear-gradient(270deg,rgba(251,251,251,0.04)_0%,rgba(251,251,251,0.38)_52%,rgba(251,251,251,0.96)_84%,#fbfbfb_100%)]" />
        <div className="absolute inset-x-0 top-0 h-36 bg-linear-to-b from-shell to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-36 bg-linear-to-t from-shell to-transparent" />
      </div>

      <div className="container-x relative">
        <div className="lg:w-[54%] lg:max-w-[600px]">
          <div className="mb-6 overflow-hidden rounded-2xl border border-line/70 lg:hidden">
            <img
              src="/how-to-donate/donasi-barang.jpg"
              alt="Relawan menyerahkan kotak donasi barang bantuan"
              loading="lazy"
              className="h-48 w-full object-cover sm:h-60"
            />
          </div>

          <ScrollReveal direction="up">
            <h2
              id="donasi-barang-title"
              className="text-[24px] leading-tight font-semibold text-brand-500 sm:text-[28px] lg:text-[32px]"
            >
              Donasi Barang
            </h2>
            <p className="mt-2 text-[13px] text-ink/85 italic sm:text-[14.5px]">
              Berikan barang sesuai dengan daftar kebutuhan yang sedang diperlukan.
            </p>
          </ScrollReveal>

          <DonationFlowTimeline
            steps={GOODS_FLOW_STEPS}
            ariaLabel="Alur langkah donasi barang"
          />
        </div>
      </div>
    </section>
  );
}
