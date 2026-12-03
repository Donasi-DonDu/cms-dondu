import { Link } from "react-router-dom";

import { HELP_CATEGORIES } from "@/features/help/data/help";
import type { IconName } from "@/shared/types";

const CATEGORY_IMAGES: Record<string, string> = {
  faq: "/landing/help/question.svg",
  guide: "/landing/help/guide.svg",
  payment: "/landing/help/payments.svg",
  contact: "/landing/help/contact.svg",
};

function resolveCategoryImage(id: string, icon: IconName): string {
  if (CATEGORY_IMAGES[id]) {
    return CATEGORY_IMAGES[id];
  }

  const normalized = `${id} ${icon}`.toLowerCase();
  if (
    normalized.includes("faq") ||
    normalized.includes("question") ||
    normalized.includes("help")
  ) {
    return "/landing/help/question.svg";
  }
  if (
    normalized.includes("guide") ||
    normalized.includes("panduan") ||
    normalized.includes("book")
  ) {
    return "/landing/help/guide.svg";
  }
  if (
    normalized.includes("pay") ||
    normalized.includes("kendala") ||
    normalized.includes("card") ||
    normalized.includes("wallet")
  ) {
    return "/landing/help/payments.svg";
  }
  return "/landing/help/contact.svg";
}

function isGuideCategory(id: string, title: string, description: string): boolean {
  const text = `${id} ${title} ${description}`.toLowerCase();
  return (
    text.includes("panduan") ||
    text.includes("guide") ||
    text.includes("penggunaan")
  );
}

function shouldApplyImageGradient(
  id: string,
  title: string,
  description: string,
): boolean {
  const text = `${id} ${title} ${description}`.toLowerCase();
  return (
    isGuideCategory(id, title, description) ||
    text.includes("kendala") ||
    text.includes("pembayaran") ||
    text.includes("payment") ||
    text.includes("kontak") ||
    text.includes("contact")
  );
}

function isFaqCategory(id: string, title: string, description: string): boolean {
  const text = `${id} ${title} ${description}`.toLowerCase();
  return (
    text.includes("faq") ||
    text.includes("pertanyaan") ||
    text.includes("question") ||
    text.includes("sering diajukan")
  );
}

export function HelpHero() {
  return (
    <section
      className="relative"
      aria-labelledby="help-hero-title"
    >
      {/* Latar hijau tetap pada posisi yang sudah disesuaikan */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 bottom-20 overflow-hidden sm:bottom-24"
        aria-hidden="true"
      >
        <div className="help-hero-surface absolute inset-0" />
        <div className="help-hero-dots absolute inset-0" />

        {/* Buletan kanan-atas */}
        <div className="help-orb-float absolute top-[-0.5rem] right-[-2rem] size-[15rem] rounded-full bg-white/10" />
        {/* Buletan kiri */}
        <div className="help-orb-float-reverse absolute top-[8.5rem] left-[-11.3rem] size-[15rem] rounded-full bg-white/5" />
      </div>

      <div className="container-x relative z-10 pt-10 pb-6 text-center sm:pt-14 sm:pb-7 lg:pt-16">
        <h1
          id="help-hero-title"
          className="mx-auto max-w-3xl text-[25px] leading-tight font-bold text-white sm:text-[32px] lg:text-[38px]"
        >
          Ada yang Bisa Kami Bantu?
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-[12px] leading-relaxed text-white/85 sm:text-[13px]">
          Temukan jawaban, panduan, dan bantuan terkait penggunaan Dondu.
        </p>
      </div>

      {/* 4 kartu diturunkan lebih jauh ke bawah */}
      <div className="container-x relative z-10 mt-6 pb-12 sm:mt-8 sm:pb-14">
        <ul className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
          {HELP_CATEGORIES.map((category, index) => {
            const isExternal = category.href.startsWith("http");
            const isAnchor = category.href.startsWith("#");
            const imageSrc = resolveCategoryImage(category.id, category.icon);
            const isGuide = isGuideCategory(
              category.id,
              category.title,
              category.description,
            );
            const hasGradient = shouldApplyImageGradient(
              category.id,
              category.title,
              category.description,
            );
            const isFaq = isFaqCategory(
              category.id,
              category.title,
              category.description,
            );

            const useExpandedRightLayout = hasGradient || isFaq;
            const gradientClass = isGuide
              ? "pointer-events-none absolute inset-0 bg-gradient-to-r from-white/55 via-white/20 to-transparent"
              : "pointer-events-none absolute inset-0 bg-gradient-to-r from-white via-white/75 to-transparent";

            const cardClassName = useExpandedRightLayout
              ? "group help-card-glow relative flex h-full min-h-[132px] items-center justify-between overflow-hidden rounded-2xl bg-white text-left shadow-card transition-[transform,box-shadow,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 hover:shadow-lift active:translate-y-0"
              : "group help-card-glow flex h-full min-h-[132px] items-center justify-between gap-3 rounded-2xl bg-white p-3.5 sm:p-4 text-left shadow-card transition-[transform,box-shadow,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 hover:shadow-lift active:translate-y-0";

            const content = useExpandedRightLayout ? (
              <>
                <div className="relative z-10 flex-1 py-3.5 pr-2 pl-3.5 sm:py-4 sm:pl-4">
                  <h2 className="text-[13px] leading-snug font-semibold text-brand-600 transition-colors duration-200 group-hover:text-brand-500 sm:text-[14px]">
                    {category.title}
                  </h2>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-ink/75">
                    {category.description}
                  </p>
                </div>

                <div className="relative flex h-full min-h-[132px] w-[44%] shrink-0 items-center justify-center overflow-hidden sm:w-[46%]">
                  <img
                    src={imageSrc}
                    alt={category.title}
                    className={
                      hasGradient
                        ? "h-full w-full object-cover object-top transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-105"
                        : "h-[92%] w-[92%] object-contain transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-105"
                    }
                  />
                  {hasGradient && (
                    <div aria-hidden="true" className={gradientClass} />
                  )}
                </div>
              </>
            ) : (
              <>
                <div className="min-w-0 flex-1">
                  <h2 className="text-[13px] leading-snug font-semibold text-brand-600 transition-colors duration-200 group-hover:text-brand-500 sm:text-[14px]">
                    {category.title}
                  </h2>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-ink/75">
                    {category.description}
                  </p>
                </div>

                <div className="relative h-18 w-18 shrink-0 overflow-hidden rounded-xl transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-105 sm:h-20 sm:w-20">
                  <img
                    src={imageSrc}
                    alt={category.title}
                    className="h-full w-full object-cover object-center"
                  />
                </div>
              </>
            );

            return (
              <li
                key={category.id}
                className="help-card-settle"
                style={{ animationDelay: `${index * 75}ms` }}
              >
                {isExternal ? (
                  <a
                    href={category.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    className={cardClassName}
                  >
                    {content}
                  </a>
                ) : isAnchor ? (
                  <a href={category.href} className={cardClassName}>
                    {content}
                  </a>
                ) : (
                  <Link to={category.href} className={cardClassName}>
                    {content}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}