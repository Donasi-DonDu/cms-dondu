
import { CurvedFlowArrow } from "@/features/how-to-donate/components/CurvedFlowArrow";
import { ScrollReveal } from "@/shared/components/ui/ScrollReveal";
import type { DonationFlowStep } from "@/features/how-to-donate/types";
import { Icon } from "@/shared/components/ui/Icon";

interface DonationFlowTimelineProps {
  steps: DonationFlowStep[];
  ariaLabel: string;
}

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
        const hasPrev = index > 0;

        return (
          <li
            key={step.id}
            className="flex w-full flex-col items-center gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
          >
            {/* Panah penghubung di ruang kosong samping kartu */}
            {hasPrev && (
              <div
                aria-hidden="true"
                className={[
                  "order-1 flex flex-1 items-center justify-center",
                  isRight ? "sm:order-1" : "sm:order-2",
                ].join(" ")}
              >
                <CurvedFlowArrow
                  variant={isRight ? "down-right" : "down-left"}
                  className={[
                    "size-10 shrink-0 sm:size-14 sm:rotate-0",
                    isRight ? "rotate-90" : "-rotate-90",
                  ].join(" ")}
                />
              </div>
            )}

            {/* Kartu langkah */}
            <ScrollReveal
              direction={isRight ? "right" : "left"}
              delayMs={index * 90}
              className={[
                "order-2 relative z-[1] w-full shrink-0 sm:w-[356px]",
                isRight ? "sm:order-2 sm:ml-auto" : "sm:order-1 sm:mr-auto",
              ].join(" ")}
            >
              <article
                className={[
                  "group how-flow-card flex min-h-[144px] w-full flex-col items-center justify-center rounded-[20px] border px-6 py-5 text-center sm:min-h-[152px] sm:px-7 sm:py-6",
                  isHighlighted
                    ? "border-brand-500 bg-brand-500 text-white"
                    : "border-line/80 bg-white text-ink",
                ].join(" ")}
              >
                <div className="flex items-center justify-center gap-3">
                  <span
                    className={[
                      "grid size-9 shrink-0 place-items-center rounded-full border-[1.75px] sm:size-10",
                      isHighlighted
                        ? "border-white text-white"
                        : "border-brand-500 text-brand-500",
                    ].join(" ")}
                  >
                    <Icon name={step.icon} size={18} />
                  </span>

                  <h3
                    className={[
                      "text-left text-[15.5px] leading-[1.3] font-bold sm:text-[17px]",
                      isHighlighted
                        ? "text-white"
                        : "text-brand-500",
                    ].join(" ")}
                  >
                    {step.title}
                  </h3>
                </div>

                <p
                  className={[
                    "mt-2.5 max-w-[300px] text-[12px] leading-[1.6] sm:text-[12.5px]",
                    isHighlighted
                      ? "text-white/95"
                      : "text-ink/80",
                  ].join(" ")}
                >
                  {step.description}
                </p>
              </article>
            </ScrollReveal>
          </li>
        );
      })}
    </ol>
  );
}
