import { Icon } from "@/features/landing/components/shared/Icon";
import { SOCIAL_LINKS } from "@/features/landing/data/site";

const WHATSAPP_HELP =
  SOCIAL_LINKS.find((social) => social.icon === "whatsapp")?.href ?? "#";

export function HelpCtaSection() {
  return (
    <section className="container-x py-14 sm:py-20">
      <div className="help-cta-surface relative overflow-hidden rounded-[28px] px-8 py-12 sm:px-14 sm:py-16 lg:px-20">
        <div
          className="absolute top-[-9rem] right-[-6rem] size-[22rem] rounded-full bg-white/10"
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
            className="inline-flex h-[52px] shrink-0 items-center gap-2.5 rounded-full bg-white px-8 text-[14px] font-semibold text-brand-600 shadow-card transition hover:bg-brand-50"
          >
            <Icon name="heart-hand" size={20} className="text-brand-500" />
            Hubungi Bantuan
          </a>
        </div>
      </div>
    </section>
  );
}
