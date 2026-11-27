import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { Icon } from "@/features/landing/components/shared/Icon";
import { SOCIAL_LINKS } from "@/features/landing/data/site";

const WHATSAPP_HELP =
  SOCIAL_LINKS.find((social) => social.icon === "whatsapp")?.href ?? "#";

export function HelpCtaSection() {
  return (
    <section className="container-x py-14 sm:py-20">
      <ScrollReveal direction="scale">
        <div className="help-cta-surface relative overflow-hidden rounded-[28px] px-8 py-12 sm:px-14 sm:py-16 lg:px-20">
          <div
            className="help-orb-float pointer-events-none absolute top-[-9rem] right-[-6rem] size-[22rem] rounded-full bg-white/10"
            aria-hidden="true"
          />
          <div
            className="help-orb-float-reverse pointer-events-none absolute bottom-[-10rem] left-[-5rem] size-[18rem] rounded-full bg-white/5"
            aria-hidden="true"
          />

          <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-[26px] leading-tight font-bold text-white italic sm:text-[32px] lg:text-[36px]">
                Belum menemukan jawaban?
              </h2>
              <p className="mt-4 max-w-md text-[13px] leading-relaxed text-white/85 sm:text-[14px]">
                Tim bantuan Dondu siap membantu jika kamu mengalami kendala yang
                belum terjawab di halaman ini.
              </p>
            </div>

            <a
              href={WHATSAPP_HELP}
              target="_blank"
              rel="noreferrer noopener"
              className="group inline-flex h-[52px] shrink-0 items-center gap-2.5 rounded-full bg-white px-8 text-[14px] font-semibold text-brand-600 shadow-card transition-[transform,background-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:bg-brand-50 hover:shadow-lift active:translate-y-0 active:scale-[0.98]"
            >
              <Icon
                name="heart-hand"
                size={20}
                className="text-brand-500 transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-115 group-hover:-rotate-12"
              />
              Hubungi Bantuan
            </a>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
