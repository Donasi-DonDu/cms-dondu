import { PAYMENT_METHODS } from "../data";
import type { PaymentMethodId, ProviderOption } from "../types";
import { MethodIcon } from "./MethodIcon";
import { PaymentLogo } from "./PaymentLogo";
import { ProviderPicker } from "./ProviderPicker";

interface PaymentMethodListProps {
  payment: PaymentMethodId;
  /** Id provider yang dipilih di state — dipakai menandai baris aktif pada daftar. */
  providerId: string;
  selectedProvider: ProviderOption | null;
  searchQuery: string;
  isExpanded: boolean;
  filteredProviders: ProviderOption[];
  onSelectMethod: (id: PaymentMethodId) => void;
  onSelectProvider: (id: string) => void;
  onSearchChange: (value: string) => void;
  onExpand: () => void;
}

/** Daftar metode pembayaran — tiap baris bisa terbuka jadi pilih provider. */
export function PaymentMethodList({
  payment,
  providerId,
  selectedProvider,
  searchQuery,
  isExpanded,
  filteredProviders,
  onSelectMethod,
  onSelectProvider,
  onSearchChange,
  onExpand,
}: PaymentMethodListProps) {
  return (
    <div className="mt-2.5 space-y-2.5 rounded-xl border border-gray-200 bg-white p-3">
      {PAYMENT_METHODS.map((method, index) => {
        const isCurrentMethod = payment === method.id;
        const isQrisSelected = method.id === "qris" && payment === "qris";
        const showExpanded =
          isCurrentMethod && method.id !== "qris" && isExpanded;
        const showCollapsedSelected =
          isCurrentMethod &&
          !isExpanded &&
          method.id !== "qris" &&
          Boolean(selectedProvider);

        // Samakan tinggi visual VA, E-Wallet, & QRIS dengan Gerai Ritel, PayLater, & Direct Debit.
        const logoSizeClass = index < 3 ? "!h-3" : "!h-3.5";

        return (
          <div
            key={method.id}
            className={[
              "overflow-hidden rounded-xl border bg-white transition",
              isQrisSelected
                ? "border-[#07875e]"
                : isCurrentMethod
                  ? "border-gray-300"
                  : "border-gray-200 hover:border-gray-300",
            ].join(" ")}
          >
            {/* Category Header Button */}
            <button
              type="button"
              onClick={() => onSelectMethod(method.id)}
              className="flex w-full items-center justify-between gap-3 px-3.5 py-3 text-left transition hover:bg-gray-50/70"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-gray-50">
                  <MethodIcon type={method.id} />
                </span>

                <div className="min-w-0">
                  <span className="block text-xs font-semibold text-gray-800 sm:text-[13px]">
                    {method.name}
                  </span>

                  {!showCollapsedSelected && (
                    <span className="mt-1.5 flex flex-wrap items-center gap-2">
                      {method.logos.map((logo) => (
                        <PaymentLogo
                          key={logo.alt}
                          src={logo.src}
                          alt={logo.alt}
                          size="summary"
                          className={logoSizeClass}
                        />
                      ))}
                    </span>
                  )}
                </div>
              </div>

              {method.id !== "qris" &&
                (showExpanded ? (
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="size-4 shrink-0 text-gray-600"
                  >
                    <path
                      d="m15 18-6-6 6-6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                ) : (
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="size-4 shrink-0 text-gray-500"
                  >
                    <path
                      d="m9 18 6-6-6-6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                ))}
            </button>

            {/* COLLAPSED SELECTED STATE */}
            {showCollapsedSelected && selectedProvider && (
              <div className="px-3.5 pb-3 pt-0.5">
                <div className="flex items-center justify-between rounded-lg border border-[#07875e] bg-white px-3 py-2">
                  <div className="flex items-center gap-3">
                    <PaymentLogo
                      src={selectedProvider.logoSrc}
                      alt={selectedProvider.label}
                      size="row"
                    />
                    <span className="text-xs font-semibold text-gray-800">
                      {selectedProvider.label}
                    </span>
                  </div>
                </div>

                <div className="mt-1.5 flex justify-end">
                  <button
                    type="button"
                    onClick={onExpand}
                    className="inline-flex items-center gap-0.5 text-[11px] font-medium text-gray-400 transition hover:text-[#07875e]"
                  >
                    <span>Lihat Lainnya</span>
                    <span aria-hidden="true">&rsaquo;</span>
                  </button>
                </div>
              </div>
            )}

            {/* EXPANDED STATE */}
            {showExpanded && (
              <div className="border-t border-gray-100 px-3.5 pb-3.5 pt-2.5">
                <ProviderPicker
                  providers={filteredProviders}
                  selectedId={providerId}
                  query={searchQuery}
                  onSelect={onSelectProvider}
                  onQueryChange={onSearchChange}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}