import type { ProviderOption } from "../types";
import { PaymentLogo } from "./PaymentLogo";

interface ProviderPickerProps {
  providers: ProviderOption[];
  selectedId: string;
  query: string;
  onSelect: (id: string) => void;
  onQueryChange: (value: string) => void;
}

/** Pencarian + daftar provider (VA / e-wallet) yang bisa dipilih. */
export function ProviderPicker({
  providers,
  selectedId,
  query,
  onSelect,
  onQueryChange,
}: ProviderPickerProps) {
  return (
    <>
      <div className="relative mb-2.5">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-gray-400"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" strokeLinecap="round" />
        </svg>
        <input
          type="text"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Cari"
          className="h-8 w-full rounded-md border border-gray-200 bg-gray-50/60 pl-8 pr-3 text-xs text-gray-700 placeholder:text-gray-400 focus:border-[#07875e] focus:bg-white focus:outline-none"
        />
      </div>

      <div className="max-h-44 space-y-1 overflow-y-auto pr-0.5">
        {providers.length > 0 ? (
          providers.map((item) => {
            const picked = selectedId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(item.id)}
                className={[
                  "group flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left transition",
                  picked
                    ? "border border-[#07875e] bg-[#07875e]/[0.03]"
                    : "border border-transparent hover:border-[#07875e]/50 hover:bg-[#eaf8f3]/40",
                ].join(" ")}
              >
                <div className="flex items-center gap-3">
                  <PaymentLogo
                    src={item.logoSrc}
                    alt={item.label}
                    size="row"
                  />
                  <span className="text-xs font-semibold text-gray-800">
                    {item.label}
                  </span>
                </div>

                {picked ? (
                  <span className="grid size-4 place-items-center rounded-full border-2 border-[#07875e]">
                    <span className="size-2 rounded-full bg-[#07875e]" />
                  </span>
                ) : (
                  <span className="text-[11px] font-medium text-[#07875e] opacity-0 transition group-hover:opacity-100">
                    {item.actionText}
                  </span>
                )}
              </button>
            );
          })
        ) : (
          <p className="py-4 text-center text-xs text-gray-400">
            Metode tidak ditemukan.
          </p>
        )}
      </div>
    </>
  );
}