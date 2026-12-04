import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";

import "@/styles/landing.css";
import "@/features/catalog/styles/catalog.css";

import { searchCampaigns } from "@/features/catalog/api/campaignsApi";

import { ScrollReveal } from "@/shared/components/ui/ScrollReveal";
import { useDonationFlow } from "@/shared/hooks/useDonationFlow";
import { SiteFooter } from "@/app/layouts/SiteFooter";
import { SiteNavbar } from "@/app/layouts/SiteNavbar";
import { LoginRequiredModal } from "@/features/auth/components/LoginRequiredModal";
import { CatalogHero } from "@/features/catalog/components/CatalogHero";
import { CatalogFilters } from "@/features/catalog/components/CatalogFilters";
import { CampaignCard } from "@/shared/components/ui/CampaignCard";
import { Pagination } from "@/features/catalog/components/Pagination";
import { DistributionSection } from "@/features/catalog/components/DistributionSection";
import { EndingSoonSection } from "@/features/catalog/components/EndingSoonSection";
import {
  CATALOG_CATEGORIES,
  CATALOG_ITEMS,
  ITEMS_PER_PAGE,
  LOCATION_OPTIONS,
  SORT_OPTIONS,
} from "@/features/catalog/data/catalog";
import type { CatalogItem } from "@/features/catalog/types";

export default function CatalogPage() {
  const location = useLocation();

  const {
    start: startDonation,
    modals,
    isLoginRequiredOpen,
    closeLoginRequired,
  } = useDonationFlow();

  const [query, setQuery] = useState("");
  const [categoryIndex, setCategoryIndex] = useState(0);
  const [city, setCity] = useState<string>(LOCATION_OPTIONS[0]);
  const [sort, setSort] = useState<string>(SORT_OPTIONS[0]);
  const [page, setPage] = useState(1);
  const [sourceItems, setSourceItems] = useState<CatalogItem[]>(CATALOG_ITEMS);

  useEffect(() => {
    const controller = new AbortController();

    void searchCampaigns({ perPage: 32, signal: controller.signal })
      .then((res) => {
        if (!controller.signal.aborted && !res.fromFallback && res.items.length > 0) {
          setSourceItems(res.items);
        }
      })
      .catch(() => {
        // Pertahankan CATALOG_ITEMS lokal saat offline atau dibatalkan.
      });

    return () => controller.abort();
  }, []);

  // Landing -> "Lihat Lainnya" membuka katalog langsung pada daftar campaign.
  useEffect(() => {
    if (!location.hash) return;

    const target = document.querySelector(location.hash);
    target?.scrollIntoView({ behavior: "auto", block: "start" });
  }, [location.hash]);

  const campaigns = useMemo<CatalogItem[]>(() => {
    const keyword = query.trim().toLowerCase();
    const category = CATALOG_CATEGORIES[categoryIndex] ?? "Semua";

    const filtered = sourceItems.filter((campaign) => {
      const matchesCategory = category === "Semua" || campaign.category === category;
      const matchesLocation =
        city === LOCATION_OPTIONS[0] || city === "Semua Lokasi" || campaign.location === city;
      const matchesQuery =
        !keyword ||
        `${campaign.title} ${campaign.excerpt} ${campaign.organizer} ${campaign.tags.join(" ")}`
          .toLowerCase()
          .includes(keyword);

      return matchesCategory && matchesLocation && matchesQuery;
    });

    if (sort === "Hampir Tercapai") {
      return [...filtered].sort(
        (a, b) => b.raised / b.target - a.raised / a.target,
      );
    }

    if (sort === "Terpopuler") {
      return [...filtered].sort((a, b) => b.donors - a.donors);
    }

    return filtered;
  }, [categoryIndex, city, query, sort, sourceItems]);

  const totalPages = Math.max(1, Math.ceil(campaigns.length / ITEMS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const visibleCampaigns = campaigns.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  return (
    <div className="landing-root catalog-root">
      <a
        href="#konten-utama"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-full focus:bg-brand-600 focus:px-4 focus:py-2 focus:text-[13px] focus:font-medium focus:text-white"
      >
        Lewati ke konten utama
      </a>

      <SiteNavbar
        containerClassName="container-x"
        query={query}
        onQueryChange={(value) => {
          setQuery(value);
          setPage(1);
        }}
      />

      <main id="konten-utama">
        <CatalogHero
          campaign={sourceItems[0] ?? CATALOG_ITEMS[0]}
          onDonate={() => startDonation(sourceItems[0] ?? CATALOG_ITEMS[0])}
        />

        <section id="katalog-donasi" className="scroll-mt-[68px] pt-14 pb-12 sm:pt-20">
          <div className="container-x">
            <ScrollReveal direction="up">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="text-[24px] leading-tight font-semibold text-brand-500 sm:text-[28px] lg:text-[32px]">
                    Katalog Donasi
                  </h2>
                  <p className="mt-2 text-[12.5px] text-ink/80 sm:text-[13px]">
                    Temukan campaign yang ingin kamu dukung melalui donasi uang maupun barang.
                  </p>
                </div>

                <p className="text-[12.5px] text-ink">{campaigns.length} Donasi Tersedia</p>
              </div>
            </ScrollReveal>

            <ScrollReveal direction="up" delayMs={80} className="relative z-20">
              <CatalogFilters
                activeCategory={categoryIndex}
                onCategoryChange={(index) => {
                  setCategoryIndex(index);
                  setPage(1);
                }}
                location={city}
                onLocationChange={(value) => {
                  setCity(value);
                  setPage(1);
                }}
                sort={sort}
                onSortChange={(value) => {
                  setSort(value);
                  setPage(1);
                }}
              />
            </ScrollReveal>

            {visibleCampaigns.length > 0 ? (
              <div className="mt-7 grid gap-5 lg:grid-cols-2 lg:gap-6">
                {visibleCampaigns.map((campaign, index) => (
                  <ScrollReveal
                    key={campaign.id}
                    direction="up"
                    delayMs={(index % 4) * 75}
                  >
                    <CampaignCard campaign={campaign} />
                  </ScrollReveal>
                ))}
              </div>
            ) : (
              <ScrollReveal direction="scale">
                <div className="mt-7 rounded-2xl border border-dashed border-line bg-white p-12 text-center">
                  <p className="text-[15px] text-muted">
                    Tidak ada campaign yang cocok dengan pencarianmu.
                  </p>
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="mt-4 inline-flex h-[38px] items-center rounded-full bg-brand-500 px-5 text-[13px] font-medium text-white transition-all duration-200 hover:bg-brand-600 active:scale-[0.97]"
                  >
                    Tampilkan semua
                  </button>
                </div>
              </ScrollReveal>
            )}

            <Pagination
              page={currentPage}
              totalPages={totalPages}
              onChange={(next) => {
                setPage(next);
                document
                  .getElementById("katalog-donasi")
                  ?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
            />
          </div>
        </section>

        <DistributionSection />

        <EndingSoonSection />
      </main>

      <SiteFooter containerClassName="container-x" />

      <LoginRequiredModal
        isOpen={isLoginRequiredOpen}
        onClose={closeLoginRequired}
        action="berdonasi"
      />
      {modals}
    </div>
  );
}