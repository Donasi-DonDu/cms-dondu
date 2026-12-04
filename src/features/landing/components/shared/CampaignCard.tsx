import { useSavedCampaigns } from "@/lib/hooks/useSavedCampaigns";
import { Link } from 'react-router-dom'

import type { Campaign } from '@/features/landing/types'
import {
  formatNumber,
  formatRupiah,
  progressPercent,
} from '@/features/landing/components/shared/format'
import { Button } from '@/features/landing/components/shared/Button'
import { Icon } from '@/features/landing/components/shared/Icon'
import { Progress } from '@/features/landing/components/shared/Progress'

interface CampaignCardProps {
  campaign: Campaign
  onDonate?: (campaign: Campaign) => void
}

export function CampaignCard({ campaign, onDonate }: CampaignCardProps) {
  const { isSaved: hasSaved, toggle } = useSavedCampaigns();
  const isSaved = hasSaved(campaign.id);

  const percent = progressPercent(campaign.raised, campaign.target);
  const href = `/katalog/${campaign.id}`;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lift">
      <div className="relative aspect-[16/9] overflow-hidden bg-soft">
        <img
          src={campaign.image}
          alt={campaign.imageAlt}
          loading="lazy"
          decoding="async"
          className="size-full object-cover transition duration-500 group-hover:scale-[1.03]"
        />

        <div className="absolute inset-x-3 top-3 flex flex-wrap items-start gap-2">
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
            "absolute top-3 right-3 grid size-8 place-items-center rounded-full shadow-sm transition",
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

        <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[10.5px] font-medium text-ink shadow-sm backdrop-blur">
          <Icon name="clock" size={12} />
          {campaign.daysLeft} Hari Lagi
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h3 className="line-clamp-2 text-[17px] leading-snug font-semibold text-ink sm:text-[19px]">
          <Link to={href} className="transition hover:text-brand-700">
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
          <Button size="md" onClick={() => onDonate?.(campaign)}>
            <img 
              src="/images/donduu-icon.svg"
              alt=""
              className="size-4 object-contain"
              />
            Donasi Sekarang
          </Button>

          <Link
            to={href}
            className="group/link inline-flex items-center gap-1.5 text-[12px] font-medium text-brand-600 transition hover:text-brand-700"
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
