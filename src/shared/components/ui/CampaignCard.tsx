import { useSavedCampaigns } from "@/shared/hooks/useSavedCampaigns";
import { Link } from 'react-router-dom'

import type { Campaign } from '@/shared/types'
import {
  campaignProgressPercent,
  formatNumber,
  formatRupiah,
} from '@/shared/utils/format'
import { Button } from '@/shared/components/ui/Button'
import { buttonClass } from '@/shared/components/ui/buttonStyles'
import { Icon } from '@/shared/components/ui/Icon'
import { Progress } from '@/shared/components/ui/Progress'

interface CampaignCardProps {
  campaign: Campaign
  onDonate?: (campaign: Campaign) => void
}

export function CampaignCard({ campaign, onDonate }: CampaignCardProps) {
  const { isSaved: hasSaved, toggle } = useSavedCampaigns();
  const isSaved = hasSaved(campaign.id);

  const percent = campaignProgressPercent(
    campaign.progressPercentage,
    campaign.raised,
    campaign.target,
  );
  const href = `/katalog/${campaign.id}`;

  const donateButtonContent = (
    <>
      <img
        src="/images/donduu-icon.svg"
        alt=""
        className="size-4 object-contain"
      />
      Donasi Sekarang
    </>
  );

  return (
    <article className="group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lift">
      <div className="relative aspect-[16/9] overflow-hidden bg-brand-50">
        {campaign.image ? (
          <img
            src={campaign.image}
            alt={campaign.imageAlt}
            loading="lazy"
            decoding="async"
            className="size-full object-cover transition duration-500 group-hover:scale-[1.03]"
          />
        ) : null}

        <div className="pointer-events-none absolute inset-x-3 top-3 flex flex-wrap items-start gap-2">
          {campaign.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-white/95 px-3 py-1 text-[10.5px] font-medium text-ink shadow-sm backdrop-blur"
            >
              {tag}
            </span>
          ))}
        </div>

        <button
          type="button"
          aria-label={`${isSaved ? "Hapus dari simpanan" : "Simpan"} campaign ${campaign.title}`}
          aria-pressed={isSaved}
          onClick={() => toggle(campaign.id)}
          className={[
            "absolute top-3 right-3 z-10 grid size-8 cursor-pointer place-items-center rounded-full shadow-sm transition",
            isSaved
              ? "bg-brand-500 text-white"
              : "bg-white/95 text-brand-600 hover:bg-white",
          ].join(" ")}
        >
          <Icon
            name="bookmark"
            size={15}
            fill={isSaved ? "currentColor" : "none"}
          />
        </button>

        <span className="pointer-events-none absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[10.5px] font-medium text-ink shadow-sm backdrop-blur">
          <Icon name="clock" size={12} />
          {campaign.daysLeft} Hari Lagi
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h3 className="line-clamp-2 text-[17px] leading-snug font-semibold text-ink sm:text-[19px]">
          <Link
            to={href}
            className="transition hover:text-brand-700 after:absolute after:inset-0 after:z-0"
          >
            {campaign.title}
          </Link>
        </h3>

        <p className="mt-2 line-clamp-3 text-[12px] leading-relaxed text-muted sm:text-[12.5px]">
          {campaign.excerpt}
        </p>

        <p className="mt-3 inline-flex items-center gap-1.5 text-[11px] text-muted">
          <Icon name="check-circle" size={13} className="text-brand-500" />
          {campaign.organizer}
        </p>

        <div className="mt-4">
          <Progress
            value={percent}
            label={`Capaian donasi ${campaign.title}`}
          />

          <div className="mt-2 flex items-baseline justify-between gap-3">
            <p className="text-[12.5px] font-semibold text-ink">
              {formatRupiah(campaign.raised)}
            </p>
            <p className="text-[11px] text-muted">
              dari {formatRupiah(campaign.target)}
            </p>
          </div>

          <div className="mt-1 flex items-baseline justify-between gap-3">
            <p className="text-[11px] font-medium text-brand-500">
              {percent}% tercapai
            </p>
            <p className="text-[11px] text-muted">
              {formatNumber(campaign.donors)} donatur
            </p>
          </div>
        </div>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5">
          {onDonate ? (
            <Button
              size="md"
              className="relative z-10"
              onClick={() => onDonate(campaign)}
            >
              {donateButtonContent}
            </Button>
          ) : (
            <Link
              to={href}
              className={buttonClass("primary", "md", "relative z-10")}
            >
              {donateButtonContent}
            </Link>
          )}

          <Link
            to={href}
            className="group/link relative z-10 inline-flex items-center gap-1.5 text-[12px] font-medium text-brand-600 transition hover:text-brand-700"
          >
            Baca Selengkapnya
            <Icon
              name="arrow-right"
              size={14}
              className="transition group-hover/link:translate-x-0.5"
            />
          </Link>
        </div>
      </div>
    </article>
  );
}
