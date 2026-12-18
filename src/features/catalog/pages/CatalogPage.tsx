import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import "@/styles/landing.css";
import "@/features/catalog/styles/catalog.css";

import { ScrollReveal } from "@/shared/components/ui/ScrollReveal";
import { SiteFooter } from "@/app/layouts/SiteFooter";
import { SiteNavbar } from "@/app/layouts/SiteNavbar";
import { CatalogHero } from "@/features/catalog/components/CatalogHero";
import { CatalogFilters } from "@/features/catalog/components/CatalogFilters";
import { CampaignCard } from "@/shared/components/ui/CampaignCard";
import { CampaignCardSkeleton } from "@/shared/components/ui/CampaignCardSkeleton";
import { SkeletonCrossfade } from "@/shared/components/ui/SkeletonCrossfade";
import { waitMinSkeletonDuration } from "@/shared/utils/skeletonDelay";
import { Pagination } from "@/features/catalog/components/Pagination";
import { DistributionSection } from "@/features/catalog/components/DistributionSection";
import { EndingSoonSection } from "@/features/catalog/components/EndingSoonSection";
import { getCampaigns, type RawCategory } from "@/features/catalog/api/campaigns";
import { getMasterData } from "@/features/catalog/api/masterDataApi";
import { getAuthToken } from "@/shared/lib/api-client";
import type { CatalogItem } from "@/features/catalog/types";
import {
  LOCATION_OPTIONS,
  SORT_OPTIONS,
  ITEMS_PER_PAGE,
} from "@/features/catalog/data/catalog";

export default function CatalogPage() {
  const location = useLocation();
  const navigate = useNavigate();
  
  const [campaigns, setCampaigns] = useState<CatalogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({ current_page: 1, per_page: ITEMS_PER_PAGE, total: 0, last_page: 1 });

  const [query, setQuery] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [categoryList, setCategoryList] = useState<RawCategory[]>([
    { id: 0, name: "Semua", slug: "", icon: "" },
  ]);
  const [city, setCity] = useState<string>(LOCATION_OPTIONS[0]);
  const [locationOptions, setLocationOptions] = useState<readonly string[]>(LOCATION_OPTIONS);
  const [sort, setSort] = useState<string>(SORT_OPTIONS[0]);
  const [page, setPage] = useState(1);
  const masterCategoriesLoadedRef = useRef(false);

  // Kategori dari master data (id asli untuk filter category_id) — fallback ke daftar statis.
  useEffect(() => {
    const controller = new AbortController();

    void getMasterData()
      .then((master) => {
        if (controller.signal.aborted) return;

        // Kota dari master data menjadi opsi filter lokasi; bawaan reset ke
        // "Semua Lokasi" karena label statis "Lokasi" tidak ada di daftar dinamis.
        if (master.cities.length > 0) {
          setLocationOptions(["Semua Lokasi", ...new Set(master.cities)]);
          setCity("Semua Lokasi");
        }

        const remote = master.campaign_categories;
        if (remote.length === 0) return;
        masterCategoriesLoadedRef.current = true;
        setCategoryList([
          { id: 0, name: "Semua", slug: "", icon: "" },
          ...remote.map((category) => ({
            id: category.id,
            name: category.name,
            slug: category.slug,
            icon: category.icon,
          })),
        ]);
      })
      .catch(() => {
        // Pertahankan daftar statis saat offline.
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    const fetchCampaigns = async () => {
      const startedAt = Date.now();
      try {
        setLoading(true);
        setError(null);
        const token = getAuthToken() ?? "";

        // Ambil kategori aktif dari API (bukan dari list statis)
        const result = await getCampaigns(token, {
          page,
          ...(query.trim() && { search: query.trim() }),
          ...(selectedCategoryId !== null && { categoryId: selectedCategoryId }),
        });
        setCampaigns(result.items);
        if (result.pagination) {
          setPagination(result.pagination);
        }
        // Daftar kategori cadangan dari hasil API (id hasil iterasi) hanya
        // dipakai bila master data belum berhasil dimuat.
        if (!masterCategoriesLoadedRef.current) {
          const uniqueNames = [...new Set(result.items.map((c) => c.category).filter(Boolean))] as string[];
          setCategoryList([
            { id: 0, name: "Semua", slug: "", icon: "" },
            ...uniqueNames.map((name, i) => ({ id: i + 1, name, slug: "", icon: "" })),
          ]);
        }
      } catch {
        setError("Gagal memuat campaign.");
      } finally {
        await waitMinSkeletonDuration(startedAt);
        setLoading(false);
      }
    };
    fetchCampaigns();
  }, [page, query, city, selectedCategoryId]);

  // Landing -> "Lihat Lainnya" membuka katalog langsung pada daftar campaign.
  useEffect(() => {
    if (!location.hash) return;

    const target = document.querySelector(location.hash);
    target?.scrollIntoView({ behavior: "auto", block: "start" });
  }, [location.hash]);

  // Sorting lokal terhadap hasil campaign dari API.
  const sortedCampaigns = useMemo<CatalogItem[]>(() => {
    if (sort === "Hampir Tercapai") {
      return [...campaigns].sort((a, b) => b.raised / b.target - a.raised / b.target);
    }
    if (sort === "Terpopuler") {
      return [...campaigns].sort((a, b) => b.donors - a.donors);
    }
    return campaigns;
  }, [campaigns, sort]);

  const totalPages = Math.max(1, pagination.last_page);
  const currentPage = pagination.current_page;
  const visibleCampaigns = sortedCampaigns;
  const heroCampaign = campaigns[0] ?? null;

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
        {loading && !heroCampaign ? (
          <section
            className="relative overflow-hidden bg-[#f3f5f4]"
            role="status"
            aria-label="Memuat campaign unggulan"
          >
            <div className="container-x flex min-h-[32rem] items-center justify-between gap-10 py-16 sm:min-h-[36rem] lg:min-h-[36.75rem] lg:py-20">
              <div className="flex-1">
                <div className="flex gap-2">
                  <span className="h-7 w-24 rounded-full skeleton-shimmer" />
                  <span className="h-7 w-28 rounded-full skeleton-shimmer" />
                </div>
                <div className="mt-4 h-10 w-4/5 max-w-2xl rounded-full skeleton-shimmer" />
                <div className="mt-2.5 h-10 w-3/5 max-w-xl rounded-full skeleton-shimmer" />
                <div className="mt-5 max-w-[34rem] space-y-2">
                  <div className="h-3.5 w-full rounded-full skeleton-shimmer" />
                  <div className="h-3.5 w-4/5 rounded-full skeleton-shimmer" />
                </div>
                <div className="mt-6 h-4 w-40 rounded-full skeleton-shimmer" />
                <div className="mt-7 h-2 w-[220px] rounded-full skeleton-shimmer" />
              </div>
              <div className="hidden w-[280px] shrink-0 flex-col items-end gap-3 lg:flex">
                <div className="h-20 w-full rounded-2xl skeleton-shimmer" />
                <div className="h-10 w-[180px] rounded-full skeleton-shimmer" />
                <div className="h-10 w-[180px] rounded-full skeleton-shimmer" />
              </div>
            </div>
          </section>
        ) : heroCampaign ? (
          <div style={{ animation: "skeletonContentIn 480ms cubic-bezier(0.22, 1, 0.36, 1)" }}>
            <CatalogHero
              campaign={heroCampaign}
              onDonate={() => navigate(`/katalog/${heroCampaign.id}?donasi=1`)}
            />
          </div>
        ) : null}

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

            {loading ? (
              <span
                aria-hidden="true"
                className="inline-block h-4 w-32 rounded-full skeleton-shimmer"
              />
            ) : (
              <p className="text-[12.5px] text-ink">{sortedCampaigns.length} Donasi Tersedia</p>
            )}
          </div>
            </ScrollReveal>

            <ScrollReveal direction="up" delayMs={80} className="relative z-20">
              <CatalogFilters
                activeCategory={
                  selectedCategoryId !== null
                    ? categoryList.find((c) => c.id === selectedCategoryId)?.name ?? "Semua"
                    : "Semua"
                }
                categories={categoryList.map((c) => c.name)}
                onCategoryChange={(name) => {
                  if (name === "Semua") {
                    setSelectedCategoryId(null);
                  } else {
                    const found = categoryList.find((c) => c.name === name);
                    setSelectedCategoryId(found?.id ?? null);
                  }
                  setPage(1);
                }}
                location={city}
                onLocationChange={(value) => {
                  setCity(value);
                  setPage(1);
                }}
                locationOptions={locationOptions}
                sort={sort}
                onSortChange={(value) => {
                  setSort(value);
                  setPage(1);
                }}
              />
            </ScrollReveal>

            <SkeletonCrossfade
              loading={loading}
              className="mt-7"
              skeleton={
                <div
                  className="grid gap-5 lg:grid-cols-2 lg:gap-6"
                  role="status"
                  aria-label="Memuat daftar campaign"
                >
                  {Array.from({ length: ITEMS_PER_PAGE }, (_, index) => (
                    <CampaignCardSkeleton key={index} />
                  ))}
                </div>
              }
            >
              {error ? (
                <div className="text-center text-red-500">{error}</div>
              ) : visibleCampaigns.length > 0 ? (
                <div className="grid gap-5 lg:grid-cols-2 lg:gap-6">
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
                  <div className="rounded-2xl border border-dashed border-line bg-white p-12 text-center">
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
            </SkeletonCrossfade>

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
    </div>
  );
}