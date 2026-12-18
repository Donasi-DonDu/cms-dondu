import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import "@/styles/landing.css";
import "@/features/catalog/styles/catalog.css";

import { SiteFooter } from "@/app/layouts/SiteFooter";
import { SiteNavbar } from "@/app/layouts/SiteNavbar";
import { searchCampaigns } from "@/features/catalog/api/campaignsApi";
import { getMasterData } from "@/features/catalog/api/masterDataApi";
import { CatalogFilters } from "@/features/catalog/components/CatalogFilters";
import { Pagination } from "@/features/catalog/components/Pagination";
import {
  ITEMS_PER_PAGE,
  LOCATION_OPTIONS,
  SORT_OPTIONS,
} from "@/features/catalog/data/catalog";
import type { CatalogItem } from "@/features/catalog/types";
import { CampaignCard } from "@/shared/components/ui/CampaignCard";
import { saveSearchHistory } from "@/shared/lib/searchHistory";

/**
 * Tampilan hasil pencarian campaign menggunakan `GET /api/campaigns`
 * serta penyimpanan riwayat pencarian terbaru.
 */
export function CatalogSearchView() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlQuery = searchParams.get("q") ?? "";

  const [draftQuery, setDraftQuery] = useState<string | null>(null);
  const query = draftQuery ?? urlQuery;

  const [activeCategory, setActiveCategory] = useState<string>("Semua");
  const [categoryOptions, setCategoryOptions] = useState<readonly string[]>([
    "Semua",
  ]);
  const [city, setCity] = useState<string>(LOCATION_OPTIONS[0]);
  const [locationOptions, setLocationOptions] = useState<readonly string[]>(
    LOCATION_OPTIONS,
  );
  const [sort, setSort] = useState<string>(SORT_OPTIONS[0]);
  const [page, setPage] = useState(1);

  const [apiItems, setApiItems] = useState<CatalogItem[]>([]);
  const [totalApiItems, setTotalApiItems] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setIsLoading(true);
      try {
        const result = await searchCampaigns({
          search: urlQuery,
          page,
          perPage: ITEMS_PER_PAGE,
          signal: controller.signal,
        });

        setApiItems(result.items);
        setTotalApiItems(result.pagination.total);
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }, 120);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [urlQuery, page]);

  // Opsi kategori & lokasi dari master data; daftar statis tetap dipakai
  // sebagai fallback saat offline.
  useEffect(() => {
    void getMasterData().then((master) => {
      if (master.campaign_categories.length > 0) {
        setCategoryOptions([
          "Semua",
          ...new Set(master.campaign_categories.map((category) => category.name)),
        ]);
      }

      if (master.cities.length > 0) {
        setLocationOptions(["Semua Lokasi", ...new Set(master.cities)]);
        setCity("Semua Lokasi");
      }
    });
  }, []);

  const filteredCampaigns = useMemo<CatalogItem[]>(() => {
    const filtered = apiItems.filter((campaign) => {
      const matchesCategory =
        activeCategory === "Semua" || campaign.category === activeCategory;

      const matchesLocation =
        city === LOCATION_OPTIONS[0] ||
        city === "Semua Lokasi" ||
        campaign.location === city;

      return matchesCategory && matchesLocation;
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
  }, [apiItems, activeCategory, city, sort]);

  const totalPages = Math.max(1, Math.ceil(totalApiItems / ITEMS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);

  const handleQueryChange = (value: string) => {
    setDraftQuery(value);
  };

  const handleSearchSubmit = () => {
    const keyword = query.trim();
    saveSearchHistory(keyword);
    setDraftQuery(null);
    setPage(1);
    setSearchParams(keyword ? { q: keyword } : {});
  };

  const handleReset = () => {
    setDraftQuery(null);
    setActiveCategory("Semua");
    setCity(locationOptions[0]);
    setSort(SORT_OPTIONS[0]);
    setPage(1);
    setSearchParams({});
  };

  return (
    <div className="landing-root catalog-root min-h-screen">
      <a
        href="#konten-utama"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-full focus:bg-brand-600 focus:px-4 focus:py-2 focus:text-[13px] focus:font-medium focus:text-white"
      >
        Lewati ke konten utama
      </a>

      <SiteNavbar
        containerClassName="container-x"
        query={query}
        onQueryChange={handleQueryChange}
        onSearchSubmit={handleSearchSubmit}
        onSearchClear={() => navigate("/katalog")}
      />

      <main id="konten-utama">
        <section
          id="hasil-pencarian"
          className="scroll-mt-[80px] pt-8 pb-14 sm:pt-12 sm:pb-20"
        >
          <div className="container-x">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="text-[22px] leading-tight font-semibold text-brand-500 sm:text-[28px]">
                  {urlQuery.trim()
                    ? `Hasil Pencarian "${urlQuery.trim()}"`
                    : "Katalog Donasi"}
                </h1>

                <p className="mt-2 text-[12px] text-ink/80 sm:text-[13px]">
                  Temukan campaign yang ingin kamu dukung melalui donasi uang
                  maupun barang.
                </p>
              </div>

              <p className="text-[12px] text-ink">
                {filteredCampaigns.length} Donasi Tersedia
              </p>
            </div>

            <CatalogFilters
              activeCategory={activeCategory}
              categories={categoryOptions}
              onCategoryChange={(name: string) => {
                setActiveCategory(name);
                setPage(1);
              }}
              location={city}
              onLocationChange={(next) => {
                setCity(next);
                setPage(1);
              }}
              locationOptions={locationOptions}
              sort={sort}
              onSortChange={(next) => {
                setSort(next);
                setPage(1);
              }}
            />

            {isLoading ? (
              <div className="mt-7 grid gap-5 lg:grid-cols-2 lg:gap-6">
                {Array.from({ length: 4 }, (_, idx) => (
                  <div
                    key={idx}
                    className="h-[340px] animate-pulse rounded-2xl border border-line bg-white p-5"
                  >
                    <div className="aspect-[16/9] rounded-xl bg-soft" />
                    <div className="mt-4 h-4 w-3/4 rounded bg-soft" />
                    <div className="mt-2 h-3 w-full rounded bg-soft" />
                    <div className="mt-6 h-2 w-full rounded-full bg-soft" />
                  </div>
                ))}
              </div>
            ) : filteredCampaigns.length > 0 ? (
              <div className="mt-7 grid gap-5 lg:grid-cols-2 lg:gap-6">
                {filteredCampaigns.map((campaign) => (
                  <CampaignCard key={campaign.id} campaign={campaign} />
                ))}
              </div>
            ) : (
              <div className="mt-7 rounded-2xl border border-dashed border-line bg-white p-10 text-center sm:p-12">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-surface">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-7 w-7 text-brand-500"
                    aria-hidden="true"
                  >
                    <circle
                      cx="11"
                      cy="11"
                      r="7"
                      stroke="currentColor"
                      strokeWidth="1.6"
                    />
                    <path
                      d="m16 16 4 4"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>

                <h2 className="mt-4 text-[15px] font-semibold text-ink">
                  Campaign tidak ditemukan
                </h2>

                <p className="mx-auto mt-2 max-w-[360px] text-[12px] leading-relaxed text-muted">
                  Tidak ada campaign yang sesuai dengan pencarian atau filter yang
                  kamu pilih. Coba gunakan kata kunci lain.
                </p>

                <button
                  type="button"
                  onClick={handleReset}
                  className="mt-5 inline-flex h-[38px] items-center rounded-full bg-brand-500 px-5 text-[12px] font-medium text-white transition hover:bg-brand-600"
                >
                  Tampilkan Semua
                </button>
              </div>
            )}

            {totalPages > 1 && (
              <Pagination
                page={currentPage}
                totalPages={totalPages}
                onChange={(next) => {
                  setPage(next);
                  document
                    .getElementById("hasil-pencarian")
                    ?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
              />
            )}
          </div>
        </section>
      </main>

      <SiteFooter containerClassName="container-x" />
    </div>
  );
}
