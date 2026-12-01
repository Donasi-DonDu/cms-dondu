import { useMemo } from "react";
import { Link } from "react-router-dom";

import { AccountShell } from "@/features/account/components/AccountShell";
import { CATALOG_ITEMS } from "@/features/catalog/data/catalog";
import { CAMPAIGNS } from "@/shared/constants/campaigns";
import { Icon } from "@/shared/components/ui/Icon";
import { ScrollReveal } from "@/shared/components/ui/ScrollReveal";
import { useSavedCampaigns } from "@/shared/hooks/useSavedCampaigns";
import type { Campaign } from "@/shared/types";
import { formatRupiah, progressPercent } from "@/shared/utils/format";

interface SavedCampaignEntry {
  savedId: string;
  detailHref: string;
  campaign: Campaign;
}

export default function SavedDonationsPage() {
  const { savedIds, toggle } = useSavedCampaigns();

  const savedCampaigns = useMemo<SavedCampaignEntry[]>(() => {
    const byId = new Map<string, Campaign>();
    for (const item of CATALOG_ITEMS) {
      byId.set(item.id, item);
    }
    for (const item of CAMPAIGNS) {
      if (!byId.has(item.id)) {
        byId.set(item.id, item);
      }
    }

    const catalogByTitle = new Map(
      CATALOG_ITEMS.map((item) => [item.title.toLowerCase(), item.id]),
    );

    const results: SavedCampaignEntry[] = [];
    for (const id of savedIds) {
      const campaign = byId.get(id);
      if (!campaign) continue;

      const isCatalogItem = CATALOG_ITEMS.some((item) => item.id === id);
      const matchedCatalogId = isCatalogItem
        ? id
        : catalogByTitle.get(campaign.title.toLowerCase());

      results.push({
        savedId: id,
        detailHref: matchedCatalogId ? `/katalog/${matchedCatalogId}` : "/katalog",
        campaign,
      });
    }

    return results;
  }, [savedIds]);

  return (
    <AccountShell activeTab="saved">
      <div>
        <h2 className="text-[18px] font-semibold text-black">
          Donasi Tersimpan
        </h2>
        <p className="mt-1 text-[14px] text-black/80">
          Kumpulan penggalangan dana yang kamu tandai untuk dipantau kembali.
        </p>

        {savedCampaigns.length === 0 ? (
          <div className="group/empty mt-6 flex flex-col items-center justify-center rounded-[14px] border border-dashed border-black/25 bg-[#fafafa] px-6 py-12 text-center transition-colors duration-300 hover:border-brand-500/45 motion-reduce:transition-none">
            <span className="grid size-12 place-items-center rounded-full bg-[#edf9f6] text-brand-500 transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover/empty:scale-110 motion-reduce:transition-none motion-reduce:group-hover/empty:scale-100">
              <Icon name="bookmark" size={22} />
            </span>

            <h3 className="mt-4 text-[16px] font-semibold text-black">
              Belum Ada Donasi Tersimpan
            </h3>
            <p className="mt-1.5 max-w-[420px] text-[13px] leading-relaxed text-black/70">
              Tandai campaign yang ingin kamu pantau kembali dengan menekan ikon
              simpan pada halaman katalog atau detail campaign.
            </p>

            <Link
              to="/katalog"
              className="group mt-5 inline-flex items-center gap-2 rounded-full bg-brand-500 px-6 py-2.5 text-[13px] font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-brand-600 hover:shadow-[0_10px_20px_-10px_rgba(6,134,93,0.6)] active:translate-y-0 active:scale-[0.98] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100"
            >
              <Icon
                name="heart-hand"
                size={16}
                className="transition-transform duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-110 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              />
              Jelajahi Katalog Campaign
            </Link>
          </div>
        ) : (
          <div className="mt-6 flex flex-col gap-5">
            {savedCampaigns.map(({ savedId, detailHref, campaign }, index) => {
              const percent = progressPercent(campaign.raised, campaign.target);

              const card = (
                <article
                  key={index === 0 ? savedId : undefined}
                  className="group/card rounded-[14px] border border-black/35 bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:border-brand-500/60 hover:shadow-[0_16px_32px_-18px_rgba(6,134,93,0.35)] sm:p-6 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      {campaign.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-brand-500 px-3.5 py-1 text-[11.5px] font-medium text-brand-500 transition-colors duration-200 group-hover/card:bg-[#edf9f6]/60 motion-reduce:transition-none"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => toggle(savedId)}
                      aria-label={`Hapus ${campaign.title} dari donasi tersimpan`}
                      aria-pressed={true}
                      className="shrink-0 cursor-pointer rounded-md p-1 text-brand-500 transition-transform duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:scale-110 hover:text-brand-600 active:scale-90 motion-reduce:transition-none motion-reduce:hover:scale-100 motion-reduce:active:scale-100"
                    >
                      <Icon name="bookmark" size={20} fill="currentColor" />
                    </button>
                  </div>

                  <h3 className="mt-4 text-[16px] font-bold text-black sm:text-[18px]">
                    {campaign.title}
                  </h3>

                  <p className="mt-2 line-clamp-2 text-[12.5px] leading-relaxed text-black/75 sm:text-[13px]">
                    {campaign.excerpt}
                  </p>

                  <div
                    className="mt-4 h-[7px] w-full overflow-hidden rounded-full bg-black/10"
                    role="progressbar"
                    aria-label={`Capaian donasi ${campaign.title}`}
                    aria-valuenow={percent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div
                      className="relative h-full overflow-hidden rounded-full bg-brand-500 transition-[width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                      style={{ width: `${percent}%` }}
                    >
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -translate-x-full bg-gradient-to-r from-transparent via-white/45 to-transparent transition-transform duration-700 ease-out group-hover/card:translate-x-[260%] motion-reduce:hidden"
                      />
                    </div>
                  </div>

                  <div className="mt-2.5 flex items-center justify-between text-[12.5px]">
                    <span className="font-semibold text-black">
                      {formatRupiah(campaign.raised)}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-black/70">
                      <Icon name="clock" size={14} />
                      {campaign.daysLeft} Hari Lagi
                    </span>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <Link
                      to={detailHref}
                      className="group inline-flex items-center gap-2 rounded-full bg-brand-500 px-6 py-2.5 text-[13px] font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-brand-600 hover:shadow-[0_10px_20px_-10px_rgba(6,134,93,0.6)] active:translate-y-0 active:scale-[0.98] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100"
                    >
                      <Icon
                        name="heart-hand"
                        size={16}
                        className="transition-transform duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-110 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                      />
                      Lihat Campaign
                    </Link>

                    <button
                      type="button"
                      onClick={() => toggle(savedId)}
                      className="cursor-pointer rounded-full border border-black/35 bg-white px-6 py-2.5 text-[13px] font-normal text-black/45 transition-all duration-200 hover:border-red-400 hover:bg-red-50/40 hover:text-red-500 active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100"
                    >
                      Hapus dari Tersimpan
                    </button>
                  </div>
                </article>
              );

              if (index === 0) {
                return card;
              }

              return (
                <ScrollReveal
                  key={savedId}
                  direction="up"
                  delayMs={Math.min(index * 80, 240)}
                >
                  {card}
                </ScrollReveal>
              );
            })}
          </div>
        )}
      </div>
    </AccountShell>
  );
}
