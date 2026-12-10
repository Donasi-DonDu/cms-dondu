import { Icon } from "@/shared/components/ui/Icon";
import { campaignProgressPercent, formatNumber, formatRupiah } from "@/shared/utils/format";
import type { CatalogItem } from "@/features/catalog/types";

interface CatalogHeroProps {
  campaign: CatalogItem;
  onDonate: () => void;
}

const SEGMENTS = 4;

/**
 * Hero halaman katalog: campaign unggulan beserta ringkasan dana,
 * sisa waktu, dan tombol donasi (mengikuti artboard desain).
 */
export function CatalogHero({ campaign, onDonate }: CatalogHeroProps) {
  const percent = campaignProgressPercent(
    campaign.progressPercentage,
    campaign.raised,
    campaign.target,
  );
  const filled = Math.round((percent / 100) * SEGMENTS);

  return (
    <section className="relative overflow-hidden bg-brand-900" aria-label="Campaign unggulan">
      {campaign.image ? (
        <img
          src={campaign.image}
          alt={campaign.imageAlt}
          fetchPriority="high"
          className="catalog-hero-ken-burns absolute inset-0 size-full object-cover"
        />
      ) : null}

      {/* Overlay hijau pekat di kiri, memudar ke kanan seperti desain. */}
      <div
        className="absolute inset-0 bg-linear-to-r from-[#06764f] from-0% via-[#06764f]/55 via-35% to-transparent to-65%"
        aria-hidden="true"
      />
      <div
        className="absolute inset-y-0 right-0 w-[18%] bg-linear-to-l from-shell via-shell/40 to-transparent"
        aria-hidden="true"
      />

      <div className="container-x relative flex min-h-[32rem] items-center justify-between gap-10 py-16 sm:min-h-[36rem] lg:min-h-[36.75rem] lg:py-20">
        <div className="flex-1">
          <div className="flex flex-wrap gap-2.5" aria-label="Kategori campaign">
            {campaign.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-white/45 px-3.5 py-1.5 text-[10.5px] font-light text-white/95"
              >
                {tag}
              </span>
            ))}
          </div>

          <h1 className="mt-4 max-w-3xl text-[28px] leading-[1.18] font-semibold text-white sm:text-[34px] lg:text-[40px]">
            {campaign.title}
          </h1>

          <p className="mt-4 max-w-[34rem] text-[12px] leading-relaxed text-white/85 sm:text-[13px]">
            {campaign.excerpt}
          </p>

          <p className="mt-5 inline-flex items-center gap-1.5 text-[11.5px] text-white/90">
            <Icon name="check-circle" size={14} />
            {campaign.organizer}
          </p>

          <div className="mt-7 flex justify-start">
            <div
              className="flex w-[220px] gap-1"
              role="progressbar"
              aria-label={`Capaian donasi ${campaign.title}`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percent}
            >
              {Array.from({ length: SEGMENTS }, (_, index) => (
                <span
                  key={index}
                  className="hero-progress-segment"
                  data-filled={index < filled}
                  style={index < filled ? { animationDelay: `${index * 110}ms` } : undefined}
                />
              ))}
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-stretch lg:hidden">
            <div className="flex-1 rounded-2xl bg-white px-4 py-3 shadow-card">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-semibold text-ink">Dana Terkumpul</p>
                <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-semibold text-ink italic">
                  {campaign.heroDaysLeft ?? campaign.daysLeft} Hari Tersisa
                </span>
              </div>
              <p className="mt-1 flex flex-wrap items-baseline gap-1.5">
                <span className="text-[17px] leading-tight font-bold text-brand-500">
                  {formatRupiah(campaign.raised)}
                </span>
                <span className="text-[11px] text-ink">
                  dari {formatRupiah(campaign.target).replace("Rp ", "")}
                </span>
              </p>
            </div>

            <button
              type="button"
              onClick={onDonate}
              className="inline-flex h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-full bg-white px-5 text-[12.5px] font-semibold text-brand-600 shadow-card transition-all duration-200 hover:bg-brand-50 active:scale-[0.97] sm:h-auto sm:min-w-[172px]"
            >
              <img
                src="/images/dondu-icon.svg"
                alt=""
                className="size-4 object-contain"
              />
              Donasi Sekarang
            </button>
          </div>
        </div>

        <div className="hidden w-[280px] shrink-0 flex-col items-end gap-3 lg:flex">
          <div className="catalog-hero-float-1 w-full rounded-2xl bg-white px-5 py-4 shadow-card transition-shadow duration-300 hover:shadow-lg">
            <p className="text-[11.5px] font-semibold text-ink">Dana Terkumpul</p>

            <p className="mt-1 flex flex-wrap items-baseline gap-2">
              <span className="text-[19px] leading-tight font-bold text-brand-500">
                {formatRupiah(campaign.raised)}
              </span>
              <span className="text-[11.5px] text-ink">dari {formatRupiah(campaign.target).replace("Rp ", "")}</span>
            </p>
          </div>

          <div className="catalog-hero-float-2 grid h-10 w-[180px] place-items-center rounded-full bg-white text-[12.5px] font-semibold text-ink italic shadow-card">
            {campaign.heroDaysLeft ?? campaign.daysLeft} Hari Tersisa
          </div>

          <button
            type="button"
            onClick={onDonate}
            className="catalog-hero-float-3 group inline-flex h-[38px] w-[180px] items-center justify-center gap-1.5 rounded-full bg-white text-[12.5px] font-semibold text-brand-600 shadow-card transition-all duration-200 hover:bg-brand-50 hover:shadow-lg active:scale-[0.97]"
          >
            <img
              src="/images/dondu-icon.svg"
              alt=""
              className="size-4 object-contain transition-transform duration-200 group-hover:scale-110"
            />
            Donasi Sekarang
          </button>

          <p className="sr-only">
            {percent}% tercapai dari {formatNumber(campaign.donors)} donatur
          </p>
        </div>
      </div>
    </section>
  );
}
