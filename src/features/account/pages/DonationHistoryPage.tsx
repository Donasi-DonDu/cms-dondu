import { useMemo, useState } from "react";

import { AccountShell } from "@/features/account/components/AccountShell";
import {
  DONATION_HISTORY_ITEMS,
  type DonationHistoryEntry,
} from "@/features/account/data/accountData";
import { Icon } from "@/shared/components/ui/Icon";
import { ScrollReveal } from "@/shared/components/ui/ScrollReveal";

type DonationTypeFilter = "Semua" | DonationHistoryEntry["type"];

const FILTER_OPTIONS: DonationTypeFilter[] = [
  "Semua",
  "Donasi Uang",
  "Donasi Barang",
];

/** Halaman daftar riwayat donasi uang dan barang milik pengguna. */
export default function DonationHistoryPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] =
    useState<DonationTypeFilter>("Semua");
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const filteredItems = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return DONATION_HISTORY_ITEMS.filter((item) => {
      const matchesType =
        selectedType === "Semua" || item.type === selectedType;

      if (!matchesType) {
        return false;
      }

      if (!normalizedQuery) {
        return true;
      }

      return [item.campaignTitle, item.type, item.summary, item.date].some(
        (value) => value.toLowerCase().includes(normalizedQuery),
      );
    });
  }, [searchQuery, selectedType]);

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedType("Semua");
  };

  return (
    <AccountShell activeTab="history">
      <section aria-labelledby="history-heading">
        <h2
          id="history-heading"
          className="text-[18px] font-semibold text-black"
        >
          Riwayat Donasi
        </h2>
        <p className="mt-1 text-[14px] text-black/80">
          Catatan aktivitas donasi uang dan barang yang pernah dilakukan.
        </p>

        <div className="mt-5 flex h-[44px] items-center gap-3 rounded-full border border-black/25 bg-[#fafafa] px-4 focus-within:border-brand-500">
          <Icon
            name="search"
            size={16}
            className="shrink-0 text-black/50"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Cari riwayat donasi..."
            aria-label="Cari riwayat donasi"
            className="w-full bg-transparent text-[13.5px] text-black placeholder:text-black/45 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setIsFilterOpen((prev) => !prev)}
            aria-expanded={isFilterOpen}
            aria-controls="donation-type-filters"
            aria-label="Filter jenis donasi"
            className={[
              "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-all duration-200 active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100",
              isFilterOpen || selectedType !== "Semua"
                ? "bg-[#edf9f6] text-brand-500"
                : "text-black/60 hover:bg-black/5 hover:text-black",
            ].join(" ")}
          >
            <Icon
              name="sliders"
              size={16}
              className={[
                "transition-transform duration-300 ease-out motion-reduce:transition-none",
                isFilterOpen ? "rotate-90" : "rotate-0",
              ].join(" ")}
            />
          </button>
        </div>

        <div
          id="donation-type-filters"
          role="group"
          aria-label="Filter jenis donasi"
          aria-hidden={!isFilterOpen}
          className={[
            "grid transition-[grid-template-rows,opacity,margin-top] duration-300 ease-out motion-reduce:transition-none",
            isFilterOpen
              ? "mt-3 grid-rows-[1fr] opacity-100"
              : "pointer-events-none mt-0 grid-rows-[0fr] opacity-0",
          ].join(" ")}
        >
          <div className="overflow-hidden">
            <div className="flex flex-wrap items-center gap-2 pt-0.5 pb-1">
              {FILTER_OPTIONS.map((option) => {
                const isActive = selectedType === option;

                return (
                  <button
                    key={option}
                    type="button"
                    tabIndex={isFilterOpen ? 0 : -1}
                    onClick={() => setSelectedType(option)}
                    aria-pressed={isActive}
                    className={[
                      "rounded-full border px-3.5 py-1.5 text-[12px] font-medium transition-all duration-200 hover:-translate-y-0.5 active:scale-95 motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100",
                      isActive
                        ? "border-brand-500 bg-[#edf9f6] text-brand-500"
                        : "border-black/20 bg-white text-black/70 hover:border-brand-500/50 hover:text-black",
                    ].join(" ")}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {filteredItems.length > 0 ? (
          <div className="mt-5 flex flex-col gap-3.5">
            {filteredItems.map((item, index) => {
              const rowContent = (
                <article className="group flex min-h-[70px] flex-wrap items-center justify-between gap-3 rounded-[10px] border border-black/35 bg-white px-5 py-3.5 transition-all duration-250 ease-out hover:-translate-y-0.5 hover:border-brand-500/60 hover:shadow-[0_10px_22px_-14px_rgba(6,134,93,0.35)] motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                  <div className="min-w-0">
                    <h3 className="text-[14px] font-semibold text-black">
                      {item.campaignTitle}
                    </h3>
                    <p className="mt-0.5 text-[12.5px] text-black/60">
                      {item.type} · {item.date} · {item.summary}
                    </p>
                  </div>

                  <span className="rounded-full bg-[#edf9f6] px-4 py-1.5 text-[12px] font-medium text-brand-500 transition-transform duration-200 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100">
                    {item.status}
                  </span>
                </article>
              );

              if (index < 3) {
                return <div key={item.id}>{rowContent}</div>;
              }

              return (
                <ScrollReveal
                  key={item.id}
                  direction="up"
                  delayMs={Math.min((index - 3) * 60, 240)}
                >
                  {rowContent}
                </ScrollReveal>
              );
            })}
          </div>
        ) : (
          <div className="mt-5 flex flex-col items-center justify-center rounded-[10px] border border-dashed border-black/25 bg-[#fafafa] px-6 py-10 text-center">
            <p className="text-[14px] font-medium text-black">
              Tidak ada riwayat donasi yang sesuai.
            </p>
            <p className="mt-1 text-[12.5px] text-black/60">
              Coba ubah kata kunci pencarian atau reset filter jenis donasi.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-4 rounded-full bg-[#edf9f6] px-4 py-1.5 text-[12.5px] font-medium text-brand-500 transition hover:bg-brand-500 hover:text-white"
            >
              Reset Filter
            </button>
          </div>
        )}
      </section>
    </AccountShell>
  );
}
