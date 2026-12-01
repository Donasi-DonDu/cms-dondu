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
      className="pointer-events-none relative mx-auto hidden w-full max-w-[640px] select-none lg:block"
    >
      <div aria-hidden="true">
        <div className="how-float-slow">
          <Frame148Mockup className="w-[620px] origin-center -rotate-[11.86deg] xl:w-[680px] xl:translate-x-8" />
        </div>

        {/* Bayangan lembut di bawah mockup (Ellipse 41) */}
        <div className="how-shadow-breathe mx-auto mt-12 h-6 w-[76%] rounded-full bg-black/22 blur-xl" />
      </div>
    </ScrollReveal>
  );
}

export function DonationStartSection() {
  const [stepOne, stepTwo, stepThree] = START_GUIDE_STEPS;

  return (
    <section className="relative overflow-hidden py-16 sm:py-20 lg:py-24">
      <Blob tone="soft" edge="left" className="top-12 -left-48 size-[30rem]" />
      <Blob tone="mint" edge="right" className="-right-52 -bottom-24 size-[38rem]" />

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

        <div className="mt-10 grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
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
          <div className="mx-auto mt-20 max-w-3xl text-center sm:mt-24">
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