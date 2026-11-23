import { Link } from "react-router-dom";

import { Icon } from "@/features/landing/components/shared/Icon";
import { CampaignCard } from "@/features/landing/components/shared/CampaignCard";
import { ENDING_SOON } from "@/features/catalog/data/catalog";
import type { Campaign } from "@/features/landing/types";

interface EndingSoonSectionProps {
  onDonate?: (campaign: Campaign) => void;
}

/** Seksi "Segera Berakhir": campaign dengan batas waktu terdekat. */
export function EndingSoonSection({ onDonate }: EndingSoonSectionProps) {
  return (
    <section className="pt-14 sm:pt-20">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-[24px] leading-tight font-semibold text-brand-500 sm:text-[28px] lg:text-[32px]">
              Segera Berakhir
            </h2>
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

        <div className="mt-7 grid gap-5 lg:grid-cols-2 lg:gap-6">
          {ENDING_SOON.map((campaign) => (
            <CampaignCard key={campaign.id} campaign={campaign} onDonate={onDonate} />
          ))}
        </div>
      </div>

      <div className="footer-fade h-[90px]" aria-hidden="true" />
    </section>
  );
}
