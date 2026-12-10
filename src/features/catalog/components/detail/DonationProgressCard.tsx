import { Icon } from "@/shared/components/ui/Icon";
import { Button } from "@/shared/components/ui/Button";
import { Progress } from "@/shared/components/ui/Progress";
import {
  campaignProgressPercent,
  formatNumber,
  formatRupiah,
} from "@/shared/utils/format";
import { useSavedCampaigns } from "@/shared/hooks/useSavedCampaigns";
import type { CatalogItem } from "@/features/catalog/types";

interface DonationProgressCardProps {
  campaign: CatalogItem;
  onDonate: () => void;
}

/** Kartu "Perkembangan Donasi" di kolom kanan (mengikuti artboard desain). */
export function DonationProgressCard({
  campaign,
  onDonate,
}: DonationProgressCardProps) {
  const { isSaved, toggle } = useSavedCampaigns();
  const saved = isSaved(campaign.id);
  const percent = campaignProgressPercent(
    campaign.progressPercentage,
    campaign.raised,
    campaign.target,
  );

  return (
    <article className="overflow-hidden rounded-2xl border border-line bg-white shadow-card">
      <div className="aspect-[16/9] w-full bg-brand-50">
        {campaign.image ? (
          <img
            src={campaign.image}
            alt={campaign.imageAlt}
            className="size-full object-cover"
          />
        ) : null}
      </div>

      <div className="p-4 sm:p-5">
        <p className="text-[12px] font-medium text-ink">
          Perkembangan Donasi
        </p>

        <Progress
          value={percent}
          label={`Capaian donasi ${campaign.title}`}
          className="mt-3"
        />

        <div className="mt-2.5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <span className="text-[17px] font-bold text-brand-500">
            {formatRupiah(campaign.raised)}
          </span>

          <span className="text-[11.5px] text-muted">
            {percent} % dari {formatRupiah(campaign.target)}
          </span>
        </div>

        <Button size="md" className="mt-4 w-full" onClick={onDonate}>
          <img
            src="/images/donduu-icon.svg"
            alt=""
            className="size-4 object-contain"
          />
          Donasi Sekarang
        </Button>

        <Button
          variant="outlineBrand"
          size="md"
          className="mt-2.5 w-full"
          aria-pressed={saved}
          onClick={() => toggle(campaign.id)}
        >
          <Icon
            name="bookmark"
            size={14}
            fill={saved ? "currentColor" : "none"}
          />
          {saved ? "Campaign Tersimpan" : "Simpan Campaign"}
        </Button>

        <p className="mt-3.5 text-center text-[11px] leading-relaxed text-muted">
          {campaign.daysLeft} Hari Tersisa · {formatNumber(campaign.donors)}{" "}
          Pendonasi Tergabung dengan kegiatan ini
        </p>
      </div>
    </article>
  );
}