import { useState } from "react";

import "@/styles/landing.css";
import "@/features/landing/styles/legal.css";

import { SiteNavbar } from "@/app/layouts/SiteNavbar";
import { SiteFooter } from "@/app/layouts/SiteFooter";
import { LegalHero } from "@/features/landing/components/LegalHero";
import type { LegalSection } from "@/features/landing/types";

interface LegalPageProps {
  /** Judul banner hero. */
  title: string;
  /** Deskripsi pendukung pada banner hero. */
  description: string;
  /** Paragraf pembuka sebelum daftar pasal. */
  intro: string;
  /** Daftar pasal yang ditampilkan berurutan. */
  sections: LegalSection[];
}

/**
 * Shell halaman legal (Syarat & Ketentuan / Kebijakan Privasi).
 * Navbar, banner, konten pasal, dan footer dibagikan agar tampilan konsisten.
 */
export function LegalPage({
  title,
  description,
  intro,
  sections,
}: LegalPageProps) {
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

      <main id="konten-utama">
        <LegalHero title={title} description={description} />

        {/* Konten pasal */}
        <section
          aria-label={`Isi ${title}`}
          className="relative w-full overflow-hidden bg-white px-4 pt-10 pb-16 sm:px-6 sm:pt-14 sm:pb-20"
        >
          {/* Lingkaran dekoratif kiri-kanan */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[24%] -right-24 size-[24rem] rounded-full bg-[#eaf6f1] sm:-right-16 sm:size-[32rem]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[28%] -right-10 size-[16rem] rounded-full border border-[#d2ece1] sm:size-[21rem]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-20 -left-28 size-[22rem] rounded-full bg-[#f1faf6] sm:size-[28rem]"
          />

          <div className="relative z-10 mx-auto w-full max-w-[780px]">
            <p className="text-center text-[12.5px] leading-[1.75] text-ink/75 sm:text-[13.5px]">
              {intro}
            </p>

            <div className="mt-7 space-y-6 sm:mt-8 sm:space-y-7">
              {sections.map((item) => (
                <section
                  key={item.number}
                  aria-label={`${item.number} ${item.title}`}
                >
                  <h2 className="text-[13.5px] leading-snug font-bold text-ink sm:text-[14.5px]">
                    {item.number} {item.title}
                  </h2>

                  <div className="mt-1.5 space-y-2">
                    {item.paragraphs.map((text, index) => (
                      <p
                        key={index}
                        className="text-[12px] leading-[1.75] text-ink/70 sm:text-[12.5px]"
                      >
                        {text}
                      </p>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter containerClassName="container-x" />
    </div>
  );
}
