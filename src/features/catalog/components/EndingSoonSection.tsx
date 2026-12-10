import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { ScrollReveal } from "@/shared/components/ui/ScrollReveal";
import { Icon } from "@/shared/components/ui/Icon";
import { CampaignCard } from "@/shared/components/ui/CampaignCard";
import { CampaignCardSkeleton } from "@/shared/components/ui/CampaignCardSkeleton";
import { SkeletonCrossfade } from "@/shared/components/ui/SkeletonCrossfade";
import { waitMinSkeletonDuration } from "@/shared/utils/skeletonDelay";
import { searchCampaigns } from "@/features/catalog/api/campaignsApi";
import type { CatalogItem } from "@/features/catalog/types";
import type { Campaign } from "@/shared/types";

interface EndingSoonSectionProps {
  onDonate?: (campaign: Campaign) => void;
}

/**
 * Seksi "Segera Berakhir": campaign dengan batas waktu terdekat.
 * Data diawali statis (ENDING_SOON) lalu diganti hasil `GET /api/campaigns`
 * (diurutkan sisa hari terkecil) bila API terjangkau.
 */
export function EndingSoonSection({ onDonate }: EndingSoonSectionProps) {
  const [items, setItems] = useState<CatalogItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    const startedAt = Date.now();
    setLoading(true);

    void searchCampaigns({ perPage: 8, signal: controller.signal })
      .then((result) => {
        if (controller.signal.aborted) return;
        if (result.fromFallback) {
          setItems([]);
          return;
        }
        setItems([...result.items].sort((a, b) => a.daysLeft - b.daysLeft).slice(0, 2));
      })
      .catch(() => {
        if (!controller.signal.aborted) setItems([]);
      })
      .finally(async () => {
        await waitMinSkeletonDuration(startedAt, undefined, controller.signal);
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, []);

  if (!loading && items.length === 0) return null;

  return (
    <section className="pt-14 sm:pt-20">
      <div className="container-x">
        <ScrollReveal direction="up">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-[24px] leading-tight font-semibold text-brand-500 sm:text-[28px] lg:text-[32px]">
                  Segera Berakhir
                </h2>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/80 bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-700">
                  <span
                    className="catalog-urgent-dot size-1.5 rounded-full bg-amber-500"
                    aria-hidden="true"
                  />
                  Mendesak
                </span>
              </div>
              <p className="mt-2 text-[12.5px] text-ink/80 italic">
                Campaign dengan batas waktu terdekat
              </p>
            </div>

            <Link
              to="/katalog"
              className="group ml-auto inline-flex items-center gap-2 text-[12.5px] font-medium text-ink/80 transition hover:text-brand-600"
            >
              Lihat Lainnya
              <Icon
                name="arrow-right"
                size={15}
                className="transition group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        </ScrollReveal>

        <SkeletonCrossfade
          loading={loading}
          className="mt-7"
          skeleton={
            <div className="grid gap-5 lg:grid-cols-2 lg:gap-6">
              {Array.from({ length: 2 }, (_, index) => (
                <CampaignCardSkeleton key={index} />
              ))}
            </div>
          }
        >
          <div className="grid gap-5 lg:grid-cols-2 lg:gap-6">
            {items.map((campaign, index) => (
              <ScrollReveal key={campaign.id} direction="scale" delayMs={index * 100}>
                <CampaignCard campaign={campaign} onDonate={onDonate} />
              </ScrollReveal>
            ))}
          </div>
        </SkeletonCrossfade>
      </div>

      <div className="footer-fade mt-10 h-[84px] sm:mt-12 sm:h-[96px]" aria-hidden="true" />
    </section>
  );
}
