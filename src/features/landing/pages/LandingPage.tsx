import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "@/features/landing/styles/landing.css";
import type { AuthMode, LandingPageProps } from "@/features/landing/types";
import { SiteNavbar } from "@/components/layout/SiteNavbar";
import { HeroSection } from "@/features/landing/components/HeroSection";
import { CampaignSection } from "@/features/landing/components/CampaignSection";
import { DonationInfoSection } from "@/features/landing/components/DonationInfoSection";
import { HowToDonateSection } from "@/features/landing/components/HowToDonateSection";
import { DonationTrackingSection } from "@/features/landing/components/DonationTrackingSection";
import { TestimonialSection } from "@/features/landing/components/TestimonialSection";
import { FAQSection } from "@/features/landing/components/FAQSection";
import { CTASection } from "@/features/landing/components/CTASection";
import { SiteFooter } from "@/components/layout/SiteFooter";

interface AuthState {
  isOpen: boolean;
  mode: AuthMode;
}

/**
 * Landing Page DONDU.
 *
 * Integrasi autentikasi:
 * - Navbar mengarahkan pengguna ke halaman login/register melalui route.
 * - CTA dan tombol donasi tetap menggunakan openAuth(mode).
 * - Bila prop AuthModal diberikan (AuthModal milik anggota 2), LandingPage
 *   merender modal tersebut dengan kontrak AuthModalProps.
 */
export default function LandingPage({
  onOpenAuth,
  AuthModal,
}: LandingPageProps) {
  const navigate = useNavigate();

  const [auth, setAuth] = useState<AuthState>({
    isOpen: false,
    mode: "login",
  });

  const [query, setQuery] = useState("");

  // Halaman lain (mis. katalog) bisa menautkan ke section landing lewat hash.
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) return;

    document.querySelector(hash)?.scrollIntoView({ behavior: "auto", block: "start" });
  }, [hash]);

  const openAuth = useCallback(
    (mode: AuthMode) => {
      if (onOpenAuth) {
        setAuth({ isOpen: true, mode });
        onOpenAuth(mode);
      } else {
        navigate(mode === "login" ? "/login" : "/register");
      }
    },
    [onOpenAuth, navigate],
  );

  const closeAuth = useCallback(() => {
    setAuth((current) => ({ ...current, isOpen: false }));
  }, []);

  const switchAuthMode = useCallback((mode: AuthMode) => {
    setAuth({ isOpen: true, mode });
  }, []);

  return (
    <div className="landing-root">
      <a
        href="#konten-utama"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-full focus:bg-brand-600 focus:px-4 focus:py-2 focus:text-[13px] focus:font-medium focus:text-white"
      >
        Lewati ke konten utama
      </a>

      <SiteNavbar query={query} onQueryChange={setQuery} containerClassName="container-x" />

      <main id="konten-utama">
        <HeroSection />
        <CampaignSection
          query={query}
          onDonate={() => openAuth("login")}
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

      {AuthModal ? (
        <AuthModal
          isOpen={auth.isOpen}
          mode={auth.mode}
          onClose={closeAuth}
          onSwitchMode={switchAuthMode}
        />
      ) : null}
    </div>
  );
}
