import { CurvedFlowArrow } from "@/features/how-to-donate/components/CurvedFlowArrow";
import { Frame148Mockup } from "@/features/how-to-donate/components/Frame148Mockup";
import { ScrollReveal } from "@/shared/components/ui/ScrollReveal";
import { START_GUIDE_STEPS } from "@/features/how-to-donate/data/howToDonate";
import type { StartGuideStep } from "@/features/how-to-donate/types";
import { Blob } from "@/shared/components/ui/Blob";
import { Icon } from "@/shared/components/ui/Icon";

function StartGuideCard({ step }: { step: StartGuideStep }) {
  const isHelpStep = step.id === "pilih-bentuk";

  return (
    <article className="group how-start-card flex w-full flex-col items-center rounded-[22px] border border-brand-100/80 px-5 py-6 text-center sm:w-[235px]">
      <span className="grid size-12 place-items-center rounded-full bg-brand-500 text-white shadow-xs transition duration-300 group-hover:scale-110 group-hover:bg-brand-600">
        {isHelpStep ? (
          <img
            src="/images/donduu-icon.svg"
            alt=""
            className="size-5 object-contain"
          />
        ) : (
          <Icon name={step.icon} size={23} />
        )}
      </span>

      <h3 className="mt-4 text-[16px] leading-snug font-bold text-brand-500">
        {step.title}
      </h3>

      <p className="mt-2 max-w-[170px] text-[12.5px] leading-snug text-ink/80">
        {step.description}
      </p>
    </article>
  );
}

function CatalogMockupPreview() {
  return (
    <ScrollReveal
      direction="right"
      delayMs={180}
      className="pointer-events-none relative mx-auto hidden w-full max-w-[520px] select-none lg:block"
    >
      <div aria-hidden="true" className="-translate-y-12 xl:-translate-y-16">
        <div className="how-float-slow flex justify-center">
          <Frame148Mockup className="w-[450px] origin-center -rotate-[11.86deg] xl:w-[500px] xl:translate-x-4" />
        </div>

        {/* Bayangan lembut di bawah mockup (Ellipse 41) */}
        <div className="how-shadow-breathe mx-auto mt-14 h-7 w-[78%] translate-x-4 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(15,23,20,0.34)_0%,rgba(15,23,20,0.16)_48%,transparent_76%)] blur-[5px] xl:mt-16 xl:translate-x-6" />
      </div>
    </ScrollReveal>
  );
}

export function DonationStartSection() {
  const [stepOne, stepTwo, stepThree] = START_GUIDE_STEPS;

  return (
    <section className="relative py-14 sm:py-16 lg:py-20">
      <Blob
        tone="soft"
        edge="left"
        className="top-[16rem] -left-48 size-[24rem] sm:top-[17rem] sm:-left-44 sm:size-[30rem]"
      />
      <Blob
        tone="mint"
        edge="right"
        className="top-[20rem] -right-48 size-[28rem] sm:top-[20rem] sm:-right-52 sm:size-[44rem]"
      />

      <div className="container-x relative">
        <ScrollReveal direction="up">
          <div>
            <h2 className="text-[24px] leading-tight font-semibold text-brand-500 sm:text-[28px] lg:text-[32px]">
              Donasimu Dimulai dari Sini
            </h2>

            <p className="mt-2.5 text-[13px] text-ink/85 italic sm:text-[14.5px]">
              Ikuti langkah sederhana berikut untuk berbagi kebaikan.
            </p>
          </div>
        </ScrollReveal>

        <div className="mt-10 grid items-start gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Kolom Kiri: 3 Kartu dalam formasi segitiga */}
          <div className="lg:col-span-6">
            <div className="mx-auto max-w-[540px] lg:mx-0">
              <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                <ScrollReveal direction="up" delayMs={80}>
                  <StartGuideCard step={stepOne} />
                </ScrollReveal>

                <CurvedFlowArrow
                  variant="right"
                  className="how-arrow-nudge size-8 shrink-0 rotate-90 sm:size-10 sm:rotate-0"
                />

                <ScrollReveal direction="up" delayMs={200}>
                  <StartGuideCard step={stepTwo} />
                </ScrollReveal>
              </div>

              <div className="relative mt-4 flex flex-col items-center sm:mt-8">
                <div className="mb-3 flex justify-center sm:absolute sm:-top-5 sm:right-[74px] sm:mb-0">
                  <CurvedFlowArrow
                    variant="down-left"
                    className="how-arrow-nudge size-9 rotate-90 sm:size-11 sm:rotate-0"
                  />
                </div>

                <ScrollReveal direction="up" delayMs={320}>
                  <StartGuideCard step={stepThree} />
                </ScrollReveal>
              </div>
            </div>
          </div>

          {/* Kolom Kanan: Mockup Katalog miring */}
          <div className="lg:col-span-6">
            <CatalogMockupPreview />
          </div>
        </div>

        {/* Section 3: Pilih Cara Kamu Membantu */}
        <ScrollReveal direction="up" delayMs={100}>
          <div className="mx-auto mt-16 max-w-3xl text-center sm:mt-20">
            <h2 className="text-[26px] leading-tight font-semibold text-brand-500 sm:text-[32px] lg:text-[36px]">
              Pilih Cara Kamu Membantu
            </h2>

            <p className="mt-3.5 text-[13px] leading-relaxed text-ink/85 italic sm:text-[14.5px]">
              Setiap kebutuhan memiliki bentuk bantuan yang berbeda. Pilih untuk
              memberikan donasi uang atau barang sesuai dengan kebutuhan campaign
              yang ingin kamu dukung.
            </p>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}