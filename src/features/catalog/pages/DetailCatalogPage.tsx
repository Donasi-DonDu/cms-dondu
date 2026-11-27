
import { useEffect, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";

import "@/features/landing/styles/landing.css";
import "@/features/catalog/styles/catalog.css";

import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { SiteNavbar } from "@/components/layout/SiteNavbar";
import { SiteFooter } from "@/components/layout/SiteFooter";

import { Icon } from "@/features/landing/components/shared/Icon";
import { CAMPAIGNS, CATEGORIES } from "@/features/landing/data/campaigns";
import type { Campaign } from "@/features/landing/types";
import { CATALOG_ITEMS } from "@/features/catalog/data/catalog";
import type { CatalogItem } from "@/features/catalog/types";

import {
  CAMPAIGN_ABOUT,
  FUND_HISTORY,
  GOODS_HISTORY,
} from "@/features/catalog/data/detail";

import { DetailSectionTitle } from "@/features/catalog/components/detail/DetailSectionTitle";
import { DonationProgressCard } from "@/features/catalog/components/detail/DonationProgressCard";
import { OrganizerCard } from "@/features/catalog/components/detail/OrganizerCard";
import { DonationItemsSection } from "@/features/catalog/components/detail/DonationItemsSection";
import { PickupLocationsCard } from "@/features/catalog/components/detail/PickupLocationsCard";
import { DonationActivitiesCard } from "@/features/catalog/components/detail/DonationActivitiesCard";
import { CommentSection } from "@/features/catalog/components/detail/CommentSection";
import { HistoryListCard } from "@/features/catalog/components/detail/HistoryListCard";
import { RelatedCampaignsSection } from "@/features/catalog/components/detail/RelatedCampaignsSection";

import DonationModal from "@/features/catalog/components/DonationModal";
import { DonasiUangModal } from "@/features/catalog/components/detail/DonasiUangModal";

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

export default function DetailCatalogPage() {
  const { id } = useParams<{ id: string }>();

  const [query, setQuery] = useState("");
  const [showDonationModal, setShowDonationModal] = useState(false);
  const [showMoneyModal, setShowMoneyModal] = useState(false);

  const landingCampaign = CAMPAIGNS.find((item) => item.id === id);

  const campaign =
    CATALOG_ITEMS.find((item) => item.id === id) ??
    (landingCampaign ? toCatalogItem(landingCampaign) : undefined);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [id]);

  if (!campaign) {
    return <Navigate to="/katalog" replace />;
  }

  const relatedCampaigns = landingCampaign
    ? CAMPAIGNS.filter((item) => item.id !== landingCampaign.id)
        .slice(0, 3)
        .map(toCatalogItem)
    : CATALOG_ITEMS.filter((item) => item.id !== campaign.id).slice(0, 3);

  const handleDonate = () => setShowDonationModal(true);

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

                  <span className="rounded-full bg-brand-50 px-3.5 py-1.5 text-[11px] font-medium text-brand-600">
                    {campaign.tags[1] ?? "Campaign Donasi"}
                  </span>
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
                    <dt className="text-[11px] text-muted">Lokasi</dt>

                    <dd className="mt-1 text-[12.5px] leading-snug font-medium text-ink">
                      {campaign.location}
                    </dd>
                  </div>

                  <div className="min-w-0">
                    <dt className="text-[11px] text-muted">
                      Batas Donasi
                    </dt>

                    <dd className="mt-1 text-[12.5px] leading-snug font-medium text-ink">
                      {campaign.deadline}
                    </dd>
                  </div>

                  <div className="min-w-0">
                    <dt className="text-[11px] text-muted">
                      Status Donasi
                    </dt>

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

                  <div className="space-y-3 text-[12.5px] leading-relaxed text-muted">
                    <p>{campaign.excerpt}</p>

                    {CAMPAIGN_ABOUT.map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                  </div>
                </article>
              </ScrollReveal>

              <ScrollReveal direction="up" delayMs={60}>
                <DonationItemsSection />
              </ScrollReveal>
              <ScrollReveal direction="up" delayMs={80}>
                <DonationActivitiesCard />
              </ScrollReveal>
              <ScrollReveal direction="up" delayMs={100}>
                <CommentSection />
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
                <PickupLocationsCard />
              </ScrollReveal>

              <ScrollReveal direction="up" delayMs={120}>
                <HistoryListCard
                  title="Riwayat Penyaluran Dana"
                  entries={FUND_HISTORY}
                />
              </ScrollReveal>

              <ScrollReveal direction="up" delayMs={150}>
                <HistoryListCard
                  title="Riwayat Donasi Barang"
                  entries={GOODS_HISTORY}
                />
              </ScrollReveal>
            </aside>
          </section>
        </div>
      </main>

      <ScrollReveal direction="up">
        <RelatedCampaignsSection campaigns={relatedCampaigns} />
      </ScrollReveal>

      <SiteFooter containerClassName="container-x" />

      {/* Modal pilihan jenis donasi */}
      {showDonationModal && (
        <DonationModal
          onClose={() => setShowDonationModal(false)}
          onSelect={(type) => {
            setShowDonationModal(false);

            if (String(type).toLowerCase().includes("uang")) {
              setShowMoneyModal(true);
            }
          }}
        />
      )}

      {/* Modal Donasi Uang */}
      <DonasiUangModal
        open={showMoneyModal}
        onClose={() => setShowMoneyModal(false)}
        campaignTitle={campaign.title}
      />
    </div>
  );
}
