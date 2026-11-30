import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "@/styles/landing.css";

import type { AuthMode } from "@/shared/types";
import { useDonationFlow } from "@/shared/hooks/useDonationFlow";

import { SiteNavbar } from "@/app/layouts/SiteNavbar";
import { SiteFooter } from "@/app/layouts/SiteFooter";

import { HeroSection } from "@/features/landing/components/HeroSection";
import { CampaignSection } from "@/features/landing/components/CampaignSection";
import { DonationInfoSection } from "@/features/landing/components/DonationInfoSection";
import { HowToDonateSection } from "@/features/landing/components/HowToDonateSection";
import { DonationTrackingSection } from "@/features/landing/components/DonationTrackingSection";
import { TestimonialSection } from "@/features/landing/components/TestimonialSection";
import { FAQSection } from "@/features/landing/components/FAQSection";
import { CTASection } from "@/features/landing/components/CTASection";

import { LoginRequiredModal } from "@/features/auth/components/LoginRequiredModal";

/**
 * Landing Page DONDU.
 *
 * Navbar dan CTASection tetap mengarahkan pengguna ke rute login/register.
 * Tombol "Donasi Sekarang" pada card kampanye memakai useDonationFlow:
 * belum login → modal Login diperlukan.
 * sudah login → modal pilihan Donasi Uang / Barang.
 */
export default function LandingPage() {
  const navigate = useNavigate();
  const { hash } = useLocation();

  const [query, setQuery] = useState("");

  const {
    start: startDonation,
    modals,
    isLoginRequiredOpen,
    closeLoginRequired,
  } = useDonationFlow();

  // Halaman lain (mis. katalog) bisa menautkan ke section landing lewat hash.
  useEffect(() => {
    if (!hash) return;

    document
      .querySelector(hash)
      ?.scrollIntoView({ behavior: "auto", block: "start" });
  }, [hash]);

  const openAuth = useCallback(
    (mode: AuthMode) => {
      navigate(mode === "login" ? "/login" : "/register");
    },
    [navigate],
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

      {/* Modal ketika pengguna belum login */}
      <LoginRequiredModal
        isOpen={isLoginRequiredOpen}
        onClose={closeLoginRequired}
        action="berdonasi"
      />

      {/* Modal pilihan Donasi Uang dan Donasi Barang */}
      {modals}
    </div>
  );
}
