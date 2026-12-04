import type { Step } from "../types";

const STEPS: Step[] = [1, 2, 3, 4];

export function Stepper({ step }: { step: Step }) {
  return (
    <div className="shrink-0 px-8 pb-3 pt-9 sm:px-14 sm:pt-11 lg:px-[14%]">
      <div className="flex items-center justify-center">
        {STEPS.map((item, index) => {
          const isCurrent = step === item;
          const isPassed = step > item;

          return (
            <div key={item} className="flex flex-1 items-center last:flex-none">
              <div
                className={[
                  "grid size-10 shrink-0 place-items-center rounded-full border text-sm font-medium transition sm:size-12 sm:text-lg",
                  isCurrent
                    ? "border-[#07875e] bg-[#07875e] text-white ring-2 ring-[#07875e] ring-offset-2"
                    : isPassed
                      ? "border-[#07875e] bg-[#07875e] text-white"
                      : "border-gray-300 bg-white text-gray-500",
                ].join(" ")}
              >
                {item}
              </div>

              {index < STEPS.length - 1 && (
                <div className="mx-2 flex-1 sm:mx-3">
                  <div
                    className={[
                      "h-0 w-full border-t-2 border-dashed",
                      step > item ? "border-[#07875e]" : "border-gray-300",
                    ].join(" ")}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
