
import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";

import "@/styles/landing.css";
import "@/features/catalog/styles/catalog.css";

import { ScrollReveal } from "@/shared/components/ui/ScrollReveal";
import { SiteNavbar } from "@/app/layouts/SiteNavbar";
import { SiteFooter } from "@/app/layouts/SiteFooter";

import { Icon } from "@/shared/components/ui/Icon";
import { getAuthToken } from "@/shared/lib/api-client";
import { getCampaignDetail, type CampaignDetailResult } from "@/features/catalog/api/campaigns";
import { CAMPAIGNS, CATEGORIES } from "@/shared/constants/campaigns";
import type { Campaign } from "@/shared/types";
import { fetchCampaignById, searchCampaigns } from "@/features/catalog/api/campaignsApi";
import { CATALOG_ITEMS } from "@/features/catalog/data/catalog";
import type { CatalogItem } from "@/features/catalog/types";

import { DetailSectionTitle } from "@/features/catalog/components/detail/DetailSectionTitle";
import { DonationProgressCard } from "@/features/catalog/components/detail/DonationProgressCard";
import { OrganizerCard } from "@/features/catalog/components/detail/OrganizerCard";
import { DonationItemsSection } from "@/features/catalog/components/detail/DonationItemsSection";
import { PickupLocationsCard } from "@/features/catalog/components/detail/PickupLocationsCard";
import { DonationActivitiesCard } from "@/features/catalog/components/detail/DonationActivitiesCard";
import { CommentSection } from "@/features/catalog/components/detail/CommentSection";
import { HistoryListCard } from "@/features/catalog/components/detail/HistoryListCard";
import { RelatedCampaignsSection } from "@/features/catalog/components/detail/RelatedCampaignsSection";

import { useDonationFlow } from "@/shared/hooks/useDonationFlow";
import { LoginRequiredModal } from "@/features/auth/components/LoginRequiredModal";

const DETAIL_GRID =
  "grid items-start gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)] lg:gap-8";

function toCatalogItem(campaign: Campaign): CatalogItem {
  return {
    ...campaign,
    category:
      CATEGORIES.find((category) => category.id === campaign.category)?.label ??
      campaign.category,
    location: "Belum ditentukan",
    deadline: "Belum ditentukan",
    status: "Aktif",
  };
}

/** Ubah CatalogItem (API publik / data lokal) menjadi bentuk detail campaign. */
function toDetailCampaign(item: CatalogItem): CampaignDetailResult["campaign"] {
  return {
    ...item,
    location: item.location || "",
    tags: item.tags ?? [],
    donationItems: [],
    pickupLocations: [],
    comments: [],
    replies: [],
    recentDonations: [],
    fundDisbursements: [],
    usageReports: [],
  };
}

export default function DetailCatalogPage() {
  const { id } = useParams<{ id: string }>();
  
  const [query, setQuery] = useState("");
  const [campaign, setCampaign] = useState<CampaignDetailResult["campaign"] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Campaign terkait dari API; null berarti masih pakai fallback statis.
  const [relatedApi, setRelatedApi] = useState<CatalogItem[] | null>(null);
  
  const donation = useDonationFlow();

  const landingCampaign = CAMPAIGNS.find((item) => item.id === id);

  // Sumber cadangan: data katalog lokal / campaign landing bila API utama gagal.
  const localCampaign = useMemo(() => {
    const fromCatalog = CATALOG_ITEMS.find((item) => item.id === id);
    if (fromCatalog) return fromCatalog;
    return landingCampaign ? toCatalogItem(landingCampaign) : undefined;
  }, [id, landingCampaign]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [id]);

  useEffect(() => {
    if (!id) return;

    let cancelled = false;
    const controller = new AbortController();

    const fetchDetail = async () => {
      setLoading(true);
      setError(null);

      // 1) API detail (data terlengkap: komentar, riwayat, kebutuhan barang)
      try {
        const token = getAuthToken() ?? "";
        const result = await getCampaignDetail(id, token);
        if (!cancelled) setCampaign(result.campaign);
        return;
      } catch {
        // lanjut ke sumber berikutnya
      }

      if (cancelled) return;

      // 2) API publik tanpa token (ringkas, tanpa data turunan)
      try {
        const item = await fetchCampaignById(id, controller.signal);
        if (item && !cancelled) {
          setCampaign(toDetailCampaign(item));
          return;
        }
      } catch {
        // lanjut ke data lokal
      }

      if (cancelled) return;

      // 3) Data lokal (katalog statis / campaign landing)
      if (localCampaign) {
        setCampaign(toDetailCampaign(localCampaign));
      } else if (!cancelled) {
        setError("Gagal memuat detail campaign.");
      }
    };

    void fetchDetail().finally(() => {
      if (!cancelled) setLoading(false);
    });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [id, localCampaign]);

  // Campaign terkait dari API (kecuali yang sedang dibuka). Fallback statis
  // dipertahankan bila API offline; hasil kosong dipercaya bila API aktif.
  useEffect(() => {
    if (!id) return;

    const controller = new AbortController();

    void searchCampaigns({ perPage: 8, signal: controller.signal })
      .then((result) => {
        if (controller.signal.aborted || result.fromFallback) return;
        setRelatedApi(result.items.filter((item) => item.id !== id).slice(0, 3));
      })
      .catch(() => {
        // Gagal koneksi / dibatalkan: pertahankan fallback statis.
      });

    return () => controller.abort();
  }, [id]);

  if (loading) {
    return (
      <div className="landing-root catalog-root">
        <SiteNavbar
          query={query}
          onQueryChange={setQuery}
          containerClassName="container-x"
        />
        <main className="container-x py-20 text-center text-sm text-muted">
          Memuat detail campaign...
        </main>
        <SiteFooter containerClassName="container-x" />
      </div>
    );
  }

  if (error || !campaign) {
    return <Navigate to="/katalog" replace />;
  }

  const relatedFallback = landingCampaign
    ? CAMPAIGNS.filter((item) => item.id !== landingCampaign.id)
        .slice(0, 3)
        .map(toCatalogItem)
    : CATALOG_ITEMS.filter((item) => item.id !== campaign.id).slice(0, 3);
  const relatedCampaigns = relatedApi ?? relatedFallback;

  const handleDonate = () => donation.start(campaign!);

  return (
    <div className="landing-root catalog-root">
      <a
        href="#konten-utama"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-full focus:bg-brand-600 focus:px-4 focus:py-2 focus:text-[13px] focus:font-medium focus:text-white"
      >
        Lewati ke konten utama
      </a>

      <SiteNavbar
        query={query}
        onQueryChange={setQuery}
        containerClassName="container-x"
      />

      <main id="konten-utama" className="pt-6 pb-10 sm:pt-8 sm:pb-12">
        <div className="container-x">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex flex-wrap items-center gap-2 text-[11.5px] text-muted"
          >
            <Link to="/katalog" className="transition hover:text-brand-600">
              Katalog Donasi
            </Link>

            <Icon name="chevron-right" size={12} />

            <span className="font-medium text-brand-600">
              Detail Campaign
            </span>
          </nav>

          {/* Layout dua kolom */}
          <section className={DETAIL_GRID}>
            {/* Kolom kiri */}
            <div className="flex min-w-0 flex-col gap-6">
              <div className="min-w-0">
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full bg-brand-50 px-3.5 py-1.5 text-[11px] font-medium text-brand-600">
                  {campaign.category}
                </span>
                {campaign.tags.slice(1).map((tag) => (
                  <span key={tag} className="rounded-full bg-brand-50 px-3.5 py-1.5 text-[11px] font-medium text-brand-600">
                    {tag}
                  </span>
                ))}
              </div>

              <h1 className="mt-4 text-[24px] leading-tight font-bold text-ink sm:text-[28px] lg:text-[32px]">
                {campaign.title}
              </h1>

              <p className="mt-3 max-w-[56ch] text-[12.5px] leading-relaxed text-muted sm:text-[13px]">
                {campaign.excerpt}
              </p>

              <p className="mt-3.5 inline-flex items-center gap-2 text-[12px] text-muted">
                <span className="grid size-6 place-items-center rounded-full bg-brand-50 text-brand-500">
                  <Icon name="badge-check" size={14} />
                </span>

                {campaign.organizer}
              </p>

              <dl className="mt-5 grid grid-cols-3 gap-3 rounded-2xl bg-brand-50 px-4 py-4 sm:px-5">
                <div className="min-w-0">
                  <dt className="text-[11px] text-muted">Batas Donasi</dt>

                  <dd className="mt-1 text-[12.5px] leading-snug font-medium text-ink">
                    {campaign.deadline}
                  </dd>
                </div>

                <div className="min-w-0">
                  <dt className="text-[11px] text-muted">Sisa Hari</dt>

                  <dd className="mt-1 text-[12.5px] leading-snug font-medium text-ink">
                    {campaign.daysLeft} hari
                  </dd>
                </div>

                <div className="min-w-0">
                  <dt className="text-[11px] text-muted">Status</dt>

                  <dd className="mt-1 text-[12.5px] leading-snug font-medium text-brand-500">
                    {campaign.status}
                  </dd>
                </div>
              </dl>
              </div>

              {/* Kartu donasi layar kecil */}
              <div className="lg:hidden">
                <DonationProgressCard
                  campaign={campaign}
                  onDonate={handleDonate}
                />
              </div>

              {/* Tentang Campaign */}
              <ScrollReveal direction="up">
                <article className="rounded-2xl border border-line bg-white p-4 shadow-card transition-shadow duration-300 hover:shadow-md sm:p-5">
                  <DetailSectionTitle title="Tentang Campaign" />

                  <div className="space-y-4 text-[12.5px] leading-relaxed text-muted">
                    <p>{campaign.excerpt}</p>

                    {campaign.purpose && (
                      <div>
                        <span className="font-semibold text-ink">Tujuan</span>
                        <p className="mt-1">{campaign.purpose}</p>
                      </div>
                    )}

                    {campaign.beneficiaries && (
                      <div>
                        <span className="font-semibold text-ink">Penerima Manfaat</span>
                        <p className="mt-1">{campaign.beneficiaries}</p>
                      </div>
                    )}

                    {campaign.fundUsagePlan && (
                      <div>
                        <span className="font-semibold text-ink">Rencana Penggunaan Dana</span>
                        <p className="mt-1">{campaign.fundUsagePlan}</p>
                      </div>
                    )}
                  </div>
                </article>
              </ScrollReveal>

              <ScrollReveal direction="up" delayMs={60}>
                <DonationItemsSection 
                  items={campaign.donationItems}
                />
              </ScrollReveal>
              <ScrollReveal direction="up" delayMs={80}>
                <DonationActivitiesCard 
                  activities={campaign.recentDonations}
                />
              </ScrollReveal>
              <ScrollReveal direction="up" delayMs={100}>
                <CommentSection 
                  campaignId={campaign.id}
                  initialComments={campaign.comments}
                />
              </ScrollReveal>
            </div>

            {/* Kolom kanan */}
            <aside
              className="flex min-w-0 flex-col gap-6"
              aria-label="Ringkasan campaign"
            >
              {/* Kartu donasi desktop */}
              <div className="hidden lg:block">
                <DonationProgressCard
                  campaign={campaign}
                  onDonate={handleDonate}
                />
              </div>

              <ScrollReveal direction="up" delayMs={60}>
                <OrganizerCard organizer={campaign.organizer} />
              </ScrollReveal>
              <ScrollReveal direction="up" delayMs={90}>
                <PickupLocationsCard 
                  locations={campaign.pickupLocations}
                />
              </ScrollReveal>

              <ScrollReveal direction="up" delayMs={120}>
                <HistoryListCard
                  title="Riwayat Penyaluran Dana"
                  entries={campaign.fundDisbursements}
                />
              </ScrollReveal>

              <ScrollReveal direction="up" delayMs={150}>
                <HistoryListCard
                  title="Riwayat Donasi Barang"
                  entries={campaign.usageReports}
                />
              </ScrollReveal>
            </aside>
          </section>
        </div>
      </main>

      {relatedCampaigns.length > 0 ? (
        <ScrollReveal direction="up">
          <RelatedCampaignsSection campaigns={relatedCampaigns} />
        </ScrollReveal>
      ) : null}

      <SiteFooter containerClassName="container-x" />

      {/* Belum login → modal "Login diperlukan"; sudah login → pilihan jenis donasi */}
      <LoginRequiredModal
        isOpen={donation.isLoginRequiredOpen}
        onClose={donation.closeLoginRequired}
        action="berdonasi"
      />
      {donation.modals}
    </div>
  );
}
