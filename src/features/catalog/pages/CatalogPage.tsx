import { useEffect, useMemo, useRef, useState } from "react";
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
import { getCampaigns, type RawCategory } from "@/features/catalog/api/campaigns";
import { getMasterData } from "@/features/catalog/api/masterDataApi";
import { getAuthToken } from "@/shared/lib/api-client";
import type { CatalogItem } from "@/features/catalog/types";
import {
  CATALOG_ITEMS,
  LOCATION_OPTIONS,
  SORT_OPTIONS,
  ITEMS_PER_PAGE,
} from "@/features/catalog/data/catalog";

export default function CatalogPage() {
  const location = useLocation();
  
  const [campaigns, setCampaigns] = useState<CatalogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({ current_page: 1, per_page: ITEMS_PER_PAGE, total: 0, last_page: 1 });

  const {
    start: startDonation,
    modals,
    isLoginRequiredOpen,
    closeLoginRequired,
  } = useDonationFlow();

  const [query, setQuery] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  // Kategori default sebagai fallback sebelum API mengembalikan daftar aktual
  const [categoryList, setCategoryList] = useState<RawCategory[]>([
    { id: 0, name: "Semua", slug: "", icon: "" },
    { id: 1, name: "Bencana Alam", slug: "bencana-alam", icon: "" },
    { id: 2, name: "Kemanusiaan", slug: "kemanusiaan", icon: "" },
    { id: 3, name: "Pendidikan", slug: "pendidikan", icon: "" },
    { id: 4, name: "Kesehatan", slug: "kesehatan", icon: "" },
  ]);
  const [city, setCity] = useState<string>(LOCATION_OPTIONS[0]);
  const [sort, setSort] = useState<string>(SORT_OPTIONS[0]);
  const [page, setPage] = useState(1);
  const [sourceItems, setSourceItems] = useState<CatalogItem[]>(CATALOG_ITEMS);
  const masterCategoriesLoadedRef = useRef(false);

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

  // Kategori dari master data (id asli untuk filter category_id) — fallback ke daftar statis.
  useEffect(() => {
    const controller = new AbortController();

    void getMasterData()
      .then((master) => {
        if (controller.signal.aborted) return;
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

  // Data utama dari API. Bila API belum mengembalikan data, gunakan
  // sourceItems (hasil searchCampaigns) yang difilter secara lokal.
  const usingApiData = campaigns.length > 0;

  const localFiltered = useMemo<CatalogItem[]>(() => {
    const keyword = query.trim().toLowerCase();
    const categoryName =
      selectedCategoryId === null
        ? "Semua"
        : categoryList.find((c) => c.id === selectedCategoryId)?.name ?? "Semua";

    return sourceItems.filter((campaign) => {
      const matchesCategory =
        categoryName === "Semua" || campaign.category === categoryName;
      const matchesLocation =
        city === LOCATION_OPTIONS[0] ||
        city === "Semua Lokasi" ||
        campaign.location === city;
      const matchesQuery =
        !keyword ||
        `${campaign.title} ${campaign.excerpt} ${campaign.organizer} ${campaign.tags.join(" ")}`
          .toLowerCase()
          .includes(keyword);

      return matchesCategory && matchesLocation && matchesQuery;
    });
  }, [sourceItems, selectedCategoryId, categoryList, city, query]);

  // Note: Backend API handles search, category, and pagination.
  // Sorting is done locally here for simplicity until backend supports it.
  const sortedCampaigns = useMemo<CatalogItem[]>(() => {
    const base = usingApiData ? campaigns : localFiltered;

    if (sort === "Hampir Tercapai") {
      return [...base].sort((a, b) => b.raised / b.target - a.raised / b.target);
    }
    if (sort === "Terpopuler") {
      return [...base].sort((a, b) => b.donors - a.donors);
    }
    return base;
  }, [usingApiData, campaigns, localFiltered, sort]);

  // Paginasi dari backend saat memakai API; lokal untuk data fallback.
  const totalPages = usingApiData
    ? Math.max(1, pagination.last_page)
    : Math.max(1, Math.ceil(sortedCampaigns.length / ITEMS_PER_PAGE));
  const currentPage = usingApiData
    ? pagination.current_page
    : Math.min(page, totalPages);
  const visibleCampaigns = usingApiData
    ? sortedCampaigns
    : sortedCampaigns.slice(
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
          campaign={campaigns[0] ?? sourceItems[0] ?? CATALOG_ITEMS[0]}
          onDonate={() =>
            startDonation(campaigns[0] ?? sourceItems[0] ?? CATALOG_ITEMS[0])
          }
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

            <p className="text-[12.5px] text-ink">{sortedCampaigns.length} Donasi Tersedia</p>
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
                sort={sort}
                onSortChange={(value) => {
                  setSort(value);
                  setPage(1);
                }}
              />
            </ScrollReveal>

            {loading ? (
              <div className="mt-7 text-center">Memuat campaign...</div>
            ) : error ? (
              <div className="mt-7 text-center text-red-500">{error}</div>
            ) : visibleCampaigns.length > 0 ? (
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