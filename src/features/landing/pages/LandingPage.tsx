
import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "@/styles/landing.css";

import type { AuthMode } from "@/shared/types";
import { useDonationFlow } from "@/shared/hooks/useDonationFlow";

import { SiteNavbar } from "@/app/layouts/SiteNavbar";
import { SiteFooter } from "@/app/layouts/SiteFooter";

import { SessionNoticeBanner } from "@/features/landing/components/SessionNoticeBanner";

import { HeroSection } from "@/features/landing/components/HeroSection";
import { CampaignSection } from "@/features/landing/components/CampaignSection";
import { DonationInfoSection } from "@/features/landing/components/DonationInfoSection";
import { HowToDonateSection } from "@/features/landing/components/HowToDonateSection";
import { DonationTrackingSection } from "@/features/landing/components/DonationTrackingSection";
import { TestimonialSection } from "@/features/landing/components/TestimonialSection";
import { FAQSection } from "@/features/landing/components/FAQSection";
import { CTASection } from "@/features/landing/components/CTASection";

import { LoginRequiredModal } from "@/features/auth/components/LoginRequiredModal";

export default function LandingPage() {
  const navigate = useNavigate();
  const { pathname, hash, state } = useLocation();

  /**
   * Rute asal dari `location.state` (halaman yang terbuka saat sesi
   * berakhir), diteruskan ke `/login` agar pengguna kembali ke sana
   * setelah masuk lagi.
   */
  const returnTo =
    typeof (state as { from?: unknown } | null)?.from === "string"
      ? (state as { from: string }).from
      : undefined;

  const [query, setQuery] = useState("");

  const {
    start: startDonation,
    modals,
    isLoginRequiredOpen,
    closeLoginRequired,
  } = useDonationFlow();

  // Mengatur posisi scroll ketika berpindah halaman atau section.
  useEffect(() => {
    if (hash && hash !== "#beranda") {
      document
        .querySelector(hash)
        ?.scrollIntoView({ behavior: "auto", block: "start" });

      return;
    }

    // Beranda selalu dimulai dari posisi paling atas.
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pathname, hash]);

  const openAuth = useCallback(
    (mode: AuthMode) => {
      navigate(mode === "login" ? "/login" : "/register", {
        state: returnTo ? { from: returnTo } : undefined,
      });
    },
    [navigate, returnTo],
  );

  return (
    <div className="landing-root">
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

      <SessionNoticeBanner />

      <main id="konten-utama">
        <HeroSection />

        <CampaignSection
          query={query}
          onDonate={startDonation}
          onResetQuery={() => setQuery("")}
        />

        <DonationInfoSection />
        <HowToDonateSection />
        <DonationTrackingSection />
        <TestimonialSection />
        <FAQSection />

        <CTASection onOpenAuth={openAuth} />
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
