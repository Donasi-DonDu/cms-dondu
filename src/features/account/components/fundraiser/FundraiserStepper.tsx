import type { FundraiserStep } from "../../types/fundraiser";

export interface FundraiserStepperProps {
  currentStep: FundraiserStep;
}

const STEPS: readonly FundraiserStep[] = [1, 2, 3, 4, 5, 6, 7];

export function FundraiserStepper({ currentStep }: FundraiserStepperProps) {
  return (
    <nav aria-label="Tahapan verifikasi penggalang donasi" className="w-full">
      <ol className="flex w-full items-center justify-between">
        {STEPS.map((step, index) => {
          const isCompleted = step < currentStep;
          const isActive = step === currentStep;
          const isLast = index === STEPS.length - 1;

          return (
            <li
              key={step}
              className={`flex items-center ${isLast ? "shrink-0" : "flex-1"}`}
            >
              <span
                aria-current={isActive ? "step" : undefined}
                aria-label={`Langkah ${step} dari 7${isCompleted ? " (selesai)" : isActive ? " (aktif)" : ""}`}
                className={[
                  "inline-flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors sm:size-9 sm:text-sm",
                  isCompleted
                    ? "bg-[#06865D] text-white"
                    : isActive
                      ? "bg-[#06865D] text-white ring-2 ring-[#06865D]/35 ring-offset-2"
                      : "border border-black/25 bg-white text-black/45",
                ].join(" ")}
              >
                {step}
              </span>

              {!isLast && (
                <span
                  aria-hidden="true"
                  className={[
                    "mx-1 h-0 flex-1 border-t-2 border-dashed sm:mx-2",
                    isCompleted ? "border-[#06865D]" : "border-black/20",
                  ].join(" ")}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
