import { CurvedFlowArrow } from "@/features/how-to-donate/components/CurvedFlowArrow";
import { ScrollReveal } from "@/features/how-to-donate/components/ScrollReveal";
import type { DonationFlowStep } from "@/features/how-to-donate/types";
import { Icon } from "@/features/landing/components/shared/Icon";

interface DonationFlowTimelineProps {
  steps: DonationFlowStep[];
  ariaLabel: string;
}

/**
 * Daftar kartu langkah zig-zag dengan panah lengkung di antara setiap langkah.
 * Dipakai oleh seksi Donasi Uang (4 langkah) dan Donasi Barang (5 langkah).
 */
export function DonationFlowTimeline({
  steps,
  ariaLabel,
}: DonationFlowTimelineProps) {
  return (
    <ol
      aria-label={ariaLabel}
      className="mt-8 flex flex-col gap-5 sm:gap-6"
    >
      {steps.map((step, index) => {
        const isRight = index % 2 === 1;
        const isHighlighted = step.highlighted === true;
        const hasNext = index < steps.length - 1;

        return (
          <li
            key={step.id}
            className="relative flex flex-col"
          >
            <ScrollReveal
              direction={isRight ? "right" : "left"}
              delayMs={index * 90}
              className={isRight ? "sm:ml-auto" : "sm:mr-auto"}
            >
              <div
                className={[
                  "group how-flow-card flex w-full flex-col items-center rounded-[22px] px-6 py-5 text-center sm:w-[360px] sm:px-7 sm:py-6",
                  isHighlighted
                    ? "bg-brand-500 text-white"
                    : "border border-line/70 bg-white text-ink",
                ].join(" ")}
              >
                <div className="flex items-center justify-center gap-3">
                  <span
                    className={[
                      "grid size-10 shrink-0 place-items-center rounded-full border-2 transition duration-300 group-hover:scale-110",
                      isHighlighted
                        ? "border-white text-white"
                        : "border-brand-500 text-brand-500",
                    ].join(" ")}
                  >
                    <Icon name={step.icon} size={19} />
                  </span>

                  <h3
                    className={[
                      "text-left text-[17px] leading-snug font-bold sm:text-[19px]",
                      isHighlighted ? "text-white" : "text-brand-500",
                    ].join(" ")}
                  >
                    {step.title}
                  </h3>
                </div>

                <p
                  className={[
                    "mt-3 max-w-[290px] text-[12.5px] leading-relaxed sm:text-[13px]",
                    isHighlighted ? "text-white/95" : "text-ink/80",
                  ].join(" ")}
                >
                  {step.description}
                </p>
              </div>
            </ScrollReveal>

            {hasNext ? (
              <div
                aria-hidden="true"
                className={[
                  "pointer-events-none flex justify-center py-1 sm:py-0",
                  isRight
                    ? "sm:absolute sm:-bottom-10 sm:right-[72px] sm:z-10"
                    : "sm:absolute sm:-bottom-10 sm:left-[72px] sm:z-10",
                ].join(" ")}
              >
                <CurvedFlowArrow
                  variant={isRight ? "down-left" : "down-right"}
                  className="how-arrow-nudge size-10 rotate-90 sm:size-14 sm:rotate-0"
                />
              </div>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
