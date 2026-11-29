import { useState } from "react";

import "@/features/landing/styles/landing.css";
import "@/features/help/styles/help.css";

import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteNavbar } from "@/components/layout/SiteNavbar";
import { HelpHero } from "@/features/help/components/HelpHero";
import { FaqSection } from "@/features/help/components/FaqSection";
import { HelpCtaSection } from "@/features/help/components/HelpCtaSection";

export default function HelpPage() {
  const [query, setQuery] = useState("");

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

      <main id="konten-utama" className="overflow-x-clip">
        <HelpHero />
        <FaqSection />
        <HelpCtaSection />
      </main>

      <SiteFooter containerClassName="container-x" />
    </div>
  );
}
