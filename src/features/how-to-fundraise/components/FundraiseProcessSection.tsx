
import heroImage from "@/assets/images/hero.png";
import { ScrollReveal } from "@/shared/components/ui/ScrollReveal";
import { FUNDRAISE_PROCESS_STEPS } from "@/features/how-to-fundraise/data/howToFundraise";
import { Icon } from "@/shared/components/ui/Icon";

function DashedFlowArrow() {
  return (
    <span
      aria-hidden="true"
      className="flex items-center justify-center py-1 text-brand-500 lg:w-10 lg:shrink-0 lg:py-0"
    >
      <span className="inline-flex rotate-90 items-center lg:w-full lg:rotate-0">
        <span className="h-px w-6 border-t-2 border-dashed border-current lg:flex-1" />
        <Icon name="chevron-right" size={14} className="-ml-1.5 shrink-0" />
      </span>
    </span>
  );
}

export function FundraiseProcessSection() {
  return (
    <section
      className="relative overflow-hidden py-16 sm:py-20"
      aria-labelledby="proses-pengajuan-title"
    >
      {/* Latar foto lembut dengan overlay netral seperti pada desain */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <img
          src={heroImage}
          alt=""
          loading="lazy"
          className="size-full object-cover object-center opacity-35"
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(241,243,242,0.88)_0%,rgba(232,236,234,0.72)_55%,rgba(241,243,242,0.92)_100%)]" />
      </div>

      <div className="container-x relative">
        <ScrollReveal direction="up" className="mx-auto max-w-2xl text-center">
          <h2
            id="proses-pengajuan-title"
            className="text-[24px] leading-tight font-semibold text-brand-500 sm:text-[28px] lg:text-[32px]"
          >
            Dari Pengajuan hingga Campaign Berjalan
          </h2>

          <p className="mt-2.5 text-[12.5px] leading-relaxed text-ink/80 sm:text-[13.5px]">
            Setiap tahapan memiliki prosesnya masing-masing sebelum campaign dapat mulai dibuka.
          </p>
        </ScrollReveal>

        <ol
          aria-label="Tahapan pengajuan hingga campaign berjalan"
          className="mt-10 flex flex-col items-center justify-center gap-2 lg:flex-row lg:flex-wrap lg:gap-1.5 xl:flex-nowrap"
        >
          {FUNDRAISE_PROCESS_STEPS.map((step, index) => {
            const isHighlighted = step.highlighted === true;
            const hasNext = index < FUNDRAISE_PROCESS_STEPS.length - 1;

            return (
              <li
                key={step.id}
                className="flex w-full max-w-[280px] flex-col items-center lg:w-auto lg:max-w-none lg:flex-row"
              >
                <ScrollReveal
                  direction="up"
                  delayMs={index * 70}
                  className="w-full lg:w-auto"
                >
                  <div
                    className={[
                      "flex items-center justify-center gap-2.5 rounded-2xl px-5 py-3.5 shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lift lg:px-5 lg:py-4",
                      isHighlighted
                        ? "bg-brand-500 text-white"
                        : "border border-line bg-white text-brand-600",
                    ].join(" ")}
                  >
                    <span
                      className={[
                        "grid size-8 shrink-0 place-items-center rounded-full border",
                        isHighlighted
                          ? "border-white/70 bg-white/10"
                          : "border-brand-500/40 bg-brand-50",
                      ].join(" ")}
                    >
                      <img
                        src={
                          isHighlighted
                            ? "/images/donduu-icon.svg"
                            : "/images/dondu-icon.svg"
                        }
                        alt=""
                        className="size-[17px] object-contain"
                      />
                    </span>

                    <span className="text-[13px] font-semibold whitespace-nowrap sm:text-[13.5px]">
                      {step.label}
                    </span>
                  </div>
                </ScrollReveal>

                {hasNext ? <DashedFlowArrow /> : null}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
