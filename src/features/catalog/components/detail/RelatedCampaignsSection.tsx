import { Link } from "react-router-dom";
import { Icon } from "@/shared/components/ui/Icon";
import type { CatalogItem } from "@/features/catalog/types";

interface RelatedCampaignsSectionProps {
  campaigns: CatalogItem[];
}

export function RelatedCampaignsSection({
  campaigns,
}: RelatedCampaignsSectionProps) {
  if (campaigns.length === 0) return null;

  return (
    <section className="overflow-hidden bg-brand-500 py-10 text-white sm:py-12">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-[22px] leading-tight font-semibold sm:text-[26px] lg:text-[28px]">
              Campaign Lain yang Bisa Kamu Dukung
            </h2>
            <p className="mt-2 text-[12.5px] text-white/85 sm:text-[13px]">
              Temukan campaign lain dengan kebutuhan yang berbeda.
            </p>
          </div>

          <Link
            to="/katalog"
            className="group inline-flex items-center gap-2 text-[12.5px] font-medium text-white transition hover:text-white/80"
          >
            Lihat Lainnya
            <Icon
              name="arrow-right"
              size={15}
              className="transition group-hover:translate-x-0.5"
            />
          </Link>
        </div>
      </div>

      <div className="catalog-scroll-x mt-7 -ml-6 flex gap-5 overflow-x-auto pr-6 pl-6 sm:-ml-24 sm:gap-6 sm:pl-0">
        {campaigns.map((item) => (
          <Link
            key={item.id}
            to={`/katalog/${item.id}`}
            className="group relative flex h-[190px] w-[min(82vw,300px)] shrink-0 items-end overflow-hidden rounded-2xl bg-brand-900 sm:h-[220px] sm:w-[368px]"
          >
            {item.image ? (
              <img
                src={item.image}
                alt={item.imageAlt}
                loading="lazy"
                className="absolute inset-0 size-full object-cover opacity-75 transition duration-500 group-hover:scale-105"
              />
            ) : null}
            <div
              className="absolute inset-0 bg-linear-to-t from-black/75 via-black/20 to-transparent"
              aria-hidden="true"
            />

            <div className="relative z-10 w-full p-4 sm:p-5">
              <div className="mb-2 flex flex-wrap gap-1.5">
                {item.tags.slice(0, 2).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-white/50 px-2.5 py-1 text-[10px] text-white"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <h3 className="line-clamp-2 text-[15px] leading-snug font-semibold text-white sm:text-[17px]">
                {item.title}
              </h3>

              <span className="mt-3 inline-flex items-center gap-1.5 text-[11.5px] text-white">
                Baca Selengkapnya
                <Icon
                  name="arrow-right"
                  size={13}
                  className="transition group-hover:translate-x-0.5"
                />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
