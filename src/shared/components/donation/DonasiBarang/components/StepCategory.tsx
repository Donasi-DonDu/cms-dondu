import { CATEGORIES } from "../data";
import type { CategoryId } from "../types";
import { CategoryIcon } from "./CategoryIcon";

interface StepCategoryProps {
  categoryId: CategoryId | null;
  error: string;
  onSelect: (id: CategoryId) => void;
  onContinue: () => void;
}

export function StepCategory({
  categoryId,
  error,
  onSelect,
  onContinue,
}: StepCategoryProps) {
  return (
    <div className="flex min-h-full flex-col justify-between pb-2">
      <div>
        <div className="space-y-4">
          {CATEGORIES.map((category) => {
            const active = categoryId === category.id;

            return (
              <button
                key={category.id}
                type="button"
                onClick={() => onSelect(category.id)}
                aria-pressed={active}
                className={[
                  "w-full rounded-[18px] border px-4 py-4 text-center transition sm:px-5",
                  active
                    ? "border-2 border-[#07875e] bg-[#edf9f5] text-[#07875e]"
                    : "border-gray-200 bg-white text-gray-700 hover:border-[#07875e] hover:text-[#07875e]",
                ].join(" ")}
              >
                <span className="flex items-center justify-center gap-3">
                  <span
                    className={[
                      "grid size-9 place-items-center rounded-lg",
                      active ? "bg-[#07875e]/10" : "bg-gray-100",
                    ].join(" ")}
                  >
                    <CategoryIcon id={category.id} />
                  </span>
                  <span className="text-base font-semibold leading-tight sm:text-lg">
                    {category.label}
                  </span>
                </span>
                <span className="mt-1 block text-xs leading-relaxed text-gray-800">
                  {category.description}
                </span>
                <span className="mt-1 block text-xs text-gray-400">
                  {category.example}
                </span>
                {active && (
                  <span className="mt-3 block rounded-xl border border-dashed border-gray-400 bg-[#e4efeb] px-4 py-3 text-left text-xs text-gray-800">
                    <span className="mb-1.5 block font-medium">
                      Ketentuan Barang:
                    </span>
                    {category.rules.map((rule, index) => (
                      <span key={rule} className="mt-1 block">
                        ✓{" "}
                        {index === 0 ? (
                          <>
                            <strong>
                              <em>Minimum:</em>
                            </strong>{" "}
                            {rule.replace(/^Minimum /, "")}
                          </>
                        ) : (
                          rule
                        )}
                      </span>
                    ))}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {error && <p className="mt-2.5 text-[11px] text-red-600">{error}</p>}
      </div>

      <div className="mt-5">
        <button
          type="button"
          onClick={onContinue}
          className="flex h-11 w-full cursor-pointer items-center justify-center rounded-xl bg-[#07875e] text-xs font-semibold text-white transition hover:bg-[#06734f] disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
          disabled={!categoryId}
        >
          Lanjutkan
        </button>
      </div>
    </div>
  );
}
