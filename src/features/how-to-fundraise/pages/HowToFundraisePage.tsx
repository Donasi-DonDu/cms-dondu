import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";

import "@/styles/landing.css";
import "@/features/how-to-fundraise/styles/howToFundraise.css";

import { SiteFooter } from "@/app/layouts/SiteFooter";
import { SiteNavbar } from "@/app/layouts/SiteNavbar";
import { FundraiseCtaSection } from "@/features/how-to-fundraise/components/FundraiseCtaSection";
import { FundraiseProcessSection } from "@/features/how-to-fundraise/components/FundraiseProcessSection";
import { FundraiseStepsSection } from "@/features/how-to-fundraise/components/FundraiseStepsSection";
import { HowToFundraiseHero } from "@/features/how-to-fundraise/components/HowToFundraiseHero";
import { PreparationSection } from "@/features/how-to-fundraise/components/PreparationSection";
import { isUserAuthenticated } from "@/shared/lib/auth";

export default function HowToFundraisePage() {
  const [query, setQuery] = useState("");
  const isLoggedIn = isUserAuthenticated();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  if (!isLoggedIn) {
    return (
      <Navigate
        to="/"
        replace
        state={{
          from: "/cara-menggalang-donasi",
          notice: "Silakan masuk ke akun Dondu untuk membuka halaman ini.",
        }}
      />
    );
  }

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
        <HowToFundraiseHero />
        <FundraiseStepsSection />
        <FundraiseProcessSection />
        <PreparationSection />
        <FundraiseCtaSection />
      </main>

      <SiteFooter containerClassName="container-x" />
    </div>
  );
}
