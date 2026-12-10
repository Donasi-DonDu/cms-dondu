import { GOODS_STEPS, MONEY_STEPS } from "@/features/landing/data/donation";
import type { DonationStep } from "@/features/landing/types";
import { Blob } from "@/shared/components/ui/Blob";
import { Icon } from "@/shared/components/ui/Icon";
import { SectionHeading } from "@/features/landing/components/SectionHeading";
import { ScrollReveal } from "@/shared/components/ui/ScrollReveal";

interface StepCardProps {
  step: DonationStep;
}

function StepCard({ step }: StepCardProps) {
  const isActive = step.active === true;

  return (
    <div
      className={[
        "group flex h-full w-[17.5rem] shrink-0 snap-start flex-col rounded-2xl px-5 py-5 text-center transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lift sm:w-[19rem]",
        isActive
          ? "bg-brand-500 text-white shadow-[0_18px_40px_-24px_rgba(6,134,93,0.9)]"
          : "border border-line bg-white text-ink shadow-[0_10px_30px_-24px_rgba(6,58,43,0.5)]",
      ].join(" ")}
    >
      <div className="flex items-center justify-center gap-2.5">
        <span
          className={[
            "grid size-9 shrink-0 place-items-center rounded-full border transition-transform duration-300 group-hover:scale-110",
            isActive
              ? "border-white/70 text-white"
              : "border-brand-500/70 text-brand-500",
          ].join(" ")}
        >
          <Icon name={step.icon} size={17} />
        </span>
        <h4
          className={[
            "text-[12.5px] leading-tight font-semibold",
            isActive ? "text-white" : "text-brand-600",
          ].join(" ")}
        >
          {step.title}
        </h4>
      </div>

      <p
        className={[
          "mt-3 text-[10.5px] leading-relaxed",
          isActive ? "text-white/85" : "text-muted",
        ].join(" ")}
      >
        {step.description}
      </p>
    </div>
  );
}

interface StepArrowProps {
  direction: "right" | "left";
}

function StepArrow({ direction }: StepArrowProps) {
  return (
    <span
      className="mx-2 flex w-9 shrink-0 items-center text-brand-500 sm:mx-3 sm:w-11"
      aria-hidden="true"
    >
      {direction === "left" ? (
        <>
          <span className="landing-arrow-nudge-left inline-flex">
            <Icon name="chevron-right" size={14} className="-mr-1 rotate-180" />
          </span>
          <span className="h-px flex-1 border-t-2 border-dashed border-current" />
        </>
      ) : (
        <>
          <span className="h-px flex-1 border-t-2 border-dashed border-current" />
          <span className="landing-arrow-nudge-right inline-flex">
            <Icon name="chevron-right" size={14} className="-ml-1" />
          </span>
        </>
      )}
    </span>
  );
}

interface StepperRowProps {
  steps: DonationStep[];
  direction: "right" | "left";
}

function StepperRow({ steps, direction }: StepperRowProps) {
  return (
    <div
      className="stepper-marquee-viewport relative left-1/2 mt-5 w-screen -translate-x-1/2 overflow-hidden py-2"
      role="list"
      aria-label={
        direction === "right" ? "Langkah donasi uang" : "Langkah donasi barang"
      }
    >
      <div
        className={[
          "stepper-marquee-track flex w-max items-stretch",
          direction === "right"
            ? "stepper-marquee-track--right"
            : "stepper-marquee-track--left",
        ].join(" ")}
      >
        {[0, 1].map((dupIndex) =>
          steps.map((step) => (
            <div
              key={`${dupIndex}-${step.id}`}
              role={dupIndex === 0 ? "listitem" : undefined}
              aria-hidden={dupIndex === 1}
              className="flex items-stretch"
            >
              <StepCard step={step} />
              <StepArrow direction={direction} />
            </div>
          )),
        )}
      </div>
    </div>
  );
}

export function HowToDonateSection() {
  const goodsSteps = [...GOODS_STEPS].reverse();

  return (
    <section
      id="cara-berdonasi"
      className="relative scroll-mt-24 overflow-hidden pt-12 pb-16 sm:pb-20"
    >
      <Blob className="-top-16 -left-24 size-[24rem] opacity-70" tone="mint" />
      <Blob
        className="top-[11rem] right-[-6rem] size-[18rem] opacity-80"
        tone="mint"
      />
      <Blob
        className="-bottom-24 left-[-6rem] size-[20rem] opacity-75"
        tone="mint"
      />
      <Blob
        className="-bottom-32 right-[-4rem] size-[24rem] opacity-85"
        tone="mint"
      />

      <div className="container-x relative">
        <ScrollReveal direction="up">
          <SectionHeading
            title="Pilih Cara Kamu Membantu"
            description="Setiap kebutuhan memiliki bentuk bantuan yang berbeda. Pilih untuk memberikan donasi uang atau barang sesuai dengan kebutuhan campaign yang ingin kamu dukung."
            align="right"
            italicDescription
          />
        </ScrollReveal>

        <div className="mt-10">
          <ScrollReveal direction="left">
            <div>
              <h3 className="text-[15px] font-semibold text-brand-700 sm:text-[16px]">
                Donasi Uang
              </h3>
              <p className="mt-1 text-[11.5px] text-muted italic">
                Berikan bantuan dalam bentuk dana untuk mendukung kebutuhan
                campaign.
              </p>
            </div>
          </ScrollReveal>

          <StepperRow steps={MONEY_STEPS} direction="right" />
        </div>

        <div className="mt-12">
          <ScrollReveal direction="right">
            <div className="text-left lg:text-right">
              <h3 className="text-[15px] font-semibold text-brand-700 sm:text-[16px]">
                Donasi Barang
              </h3>
              <p className="mt-1 text-[11.5px] text-muted italic">
                Berikan barang sesuai dengan daftar kebutuhan yang sedang
                diperlukan.
              </p>
            </div>
          </ScrollReveal>

          <StepperRow steps={goodsSteps} direction="left" />
        </div>
      </div>
    </section>
  );
}
