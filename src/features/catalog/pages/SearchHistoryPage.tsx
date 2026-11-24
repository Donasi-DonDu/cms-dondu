import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";

import "@/features/landing/styles/landing.css";
import "@/features/catalog/styles/catalog.css";

import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteNavbar } from "@/components/layout/SiteNavbar";

import { CatalogFilters } from "@/features/catalog/components/CatalogFilters";
import { CampaignCard } from "@/features/landing/components/shared/CampaignCard";
import { Pagination } from "@/features/catalog/components/Pagination";

import {
  CATALOG_CATEGORIES,
  CATALOG_ITEMS,
  ITEMS_PER_PAGE,
  LOCATION_OPTIONS,
  SORT_OPTIONS,
} from "@/features/catalog/data/catalog";

import type { CatalogItem } from "@/features/catalog/types";

const SEARCH_HISTORY_KEY = "dondu-search-history";
const MAX_HISTORY = 8;

function getSearchHistory(): string[] {
  try {
    const saved = localStorage.getItem(SEARCH_HISTORY_KEY);

    if (!saved) return [];

    const parsed: unknown = JSON.parse(saved);

    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (item): item is string => typeof item === "string",
    );
  } catch {
    return [];
  }
}

function saveSearchHistory(value: string) {
  const keyword = value.trim();

  if (!keyword) return;

  const history = getSearchHistory();

  const updated = [
    keyword,
    ...history.filter(
      (item) => item.toLowerCase() !== keyword.toLowerCase(),
    ),
  ].slice(0, MAX_HISTORY);

  try {
    localStorage.setItem(
      SEARCH_HISTORY_KEY,
      JSON.stringify(updated),
    );
  } catch {
    // Abaikan jika localStorage tidak tersedia.
  }
}

export default function SearchHistoryPage() {
  const location = useLocation();

  const [query, setQuery] = useState(() => {
    return new URLSearchParams(window.location.search).get("q") ?? "";
  });

  const [categoryIndex, setCategoryIndex] = useState(0);
  const [city, setCity] = useState<string>(LOCATION_OPTIONS[0]);
  const [sort, setSort] = useState<string>(SORT_OPTIONS[0]);
  const [page, setPage] = useState(1);

  useEffect(() => {
    const urlQuery = new URLSearchParams(location.search).get("q") ?? "";
    setQuery(urlQuery);
  }, [location.search]);

  const handleSearchSubmit = () => {
    saveSearchHistory(query);
    setPage(1);
  };

  const campaigns = useMemo<CatalogItem[]>(() => {
    const keyword = query.trim().toLowerCase();
    const category = CATALOG_CATEGORIES[categoryIndex] ?? "Semua";

    const filtered = CATALOG_ITEMS.filter((campaign) => {
      const matchesCategory =
        category === "Semua" || campaign.category === category;

      const matchesLocation =
        city === LOCATION_OPTIONS[0] ||
        city === "Semua Lokasi" ||
        campaign.location === city;

      const searchableText = [
        campaign.title,
        campaign.excerpt,
        campaign.organizer,
        campaign.category,
        campaign.location,
        ...campaign.tags,
      ]
        .join(" ")
        .toLowerCase();

      const matchesQuery =
        !keyword || searchableText.includes(keyword);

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
  }, [categoryIndex, city, query, sort]);

  const totalPages = Math.max(
    1,
    Math.ceil(campaigns.length / ITEMS_PER_PAGE),
  );

  const currentPage = Math.min(page, totalPages);

  const visibleCampaigns = campaigns.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  useEffect(() => {
    setPage(1);
  }, [query, categoryIndex, city, sort]);

  const handleReset = () => {
    setQuery("");
    setCategoryIndex(0);
    setCity(LOCATION_OPTIONS[0]);
    setSort(SORT_OPTIONS[0]);
    setPage(1);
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
        onQueryChange={setQuery}
        onSearchSubmit={handleSearchSubmit}
      />

      <main id="konten-utama">
        <section
          id="hasil-pencarian"
          className="scroll-mt-[80px] pt-10 pb-14 sm:pt-12 sm:pb-20"
        >
          <div className="container-x">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="text-[24px] leading-tight font-semibold text-brand-500 sm:text-[28px]">
                  Katalog Donasi
                </h1>

                <p className="mt-2 text-[12px] text-ink/80 sm:text-[13px]">
                  Temukan campaign yang ingin kamu dukung melalui donasi
                  uang maupun barang.
                </p>
              </div>

              <p className="text-[12px] text-ink">
                {campaigns.length} Donasi Tersedia
              </p>
            </div>

            <CatalogFilters
              activeCategory={categoryIndex}
              onCategoryChange={setCategoryIndex}
              location={city}
              onLocationChange={setCity}
              sort={sort}
              onSortChange={setSort}
            />

            {visibleCampaigns.length > 0 ? (
              <div className="mt-7 grid gap-5 lg:grid-cols-2 lg:gap-6">
                {visibleCampaigns.map((campaign) => (
                  <CampaignCard
                    key={campaign.id}
                    campaign={campaign}
                  />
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
                  Tidak ada campaign yang sesuai dengan pencarian atau
                  filter yang kamu pilih. Coba gunakan kata kunci lain.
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

            {campaigns.length > ITEMS_PER_PAGE && (
              <Pagination
                page={currentPage}
                totalPages={totalPages}
                onChange={(next) => {
                  setPage(next);
                  document
                    .getElementById("hasil-pencarian")
                    ?.scrollIntoView({
                      behavior: "smooth",
                      block: "start",
                    });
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