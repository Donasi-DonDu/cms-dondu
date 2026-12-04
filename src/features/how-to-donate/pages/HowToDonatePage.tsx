import { useEffect, useState } from "react";

import "@/features/landing/styles/landing.css";
import "@/features/how-to-donate/styles/howToDonate.css";

import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteNavbar } from "@/components/layout/SiteNavbar";
import { DonationStartSection } from "@/features/how-to-donate/components/DonationStartSection";
import { GoodsDonationSection } from "@/features/how-to-donate/components/GoodsDonationSection";
import { HowToDonateCtaSection } from "@/features/how-to-donate/components/HowToDonateCtaSection";
import { HowToDonateHero } from "@/features/how-to-donate/components/HowToDonateHero";
import { MoneyDonationSection } from "@/features/how-to-donate/components/MoneyDonationSection";

export default function HowToDonatePage() {
  const [query, setQuery] = useState("");

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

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
        <HowToDonateHero />
        <DonationStartSection />
        <MoneyDonationSection />
        <GoodsDonationSection />
        <HowToDonateCtaSection />
      </main>

      <SiteFooter containerClassName="container-x" />
    </div>
  );
}
