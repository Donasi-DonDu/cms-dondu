import { Link } from "react-router-dom";

import { ScrollReveal } from "@/features/how-to-donate/components/ScrollReveal";
import { Icon } from "@/features/landing/components/shared/Icon";

export function HowToDonateCtaSection() {
  return (
    <section className="how-prefooter-fade pt-12 pb-16 sm:pt-16 sm:pb-20">
      <div className="container-x">
        <ScrollReveal direction="scale">
          <div className="how-cta-surface relative overflow-hidden rounded-[28px] px-7 py-10 sm:px-12 sm:py-14 lg:px-16 lg:py-16">
            <div
              aria-hidden="true"
              className="how-float-slow pointer-events-none absolute -top-24 -right-16 size-[20rem] rounded-full bg-white/10"
            />

            <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <h2 className="text-[24px] leading-tight font-bold text-white italic sm:text-[30px] lg:text-[36px]">
                  Sudah Menemukan Campaign yang Ingin Kamu Bantu?
                </h2>
                <p className="mt-4 max-w-xl text-[13px] leading-relaxed text-white/90 sm:text-[14.5px]">
                  Pilih campaign yang sesuai dan berikan bantuan dalam bentuk yang paling
                  memungkinkan untuk kamu berikan.
                </p>
              </div>

              <Link
                to="/katalog"
                className="group inline-flex h-[52px] shrink-0 items-center gap-2.5 rounded-full bg-white px-8 text-[14px] font-bold text-brand-600 shadow-card transition duration-300 hover:-translate-y-0.5 hover:bg-brand-50 hover:shadow-lift active:scale-[0.98] sm:h-[56px] sm:px-9 sm:text-[15px]"
              >
                <Icon
                  name="heart-hand"
                  size={20}
                  className="text-brand-500 transition-transform duration-300 group-hover:scale-110"
                />
                Lihat Campaign
              </Link>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
