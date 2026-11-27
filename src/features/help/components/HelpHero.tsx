import { Link } from "react-router-dom";

import { Icon } from "@/features/landing/components/shared/Icon";
import { HELP_CATEGORIES } from "@/features/help/data/help";

export function HelpHero() {
  return (
    <section
      className="relative overflow-hidden"
      aria-labelledby="help-hero-title"
    >
      <div className="help-hero-surface absolute inset-0" aria-hidden="true" />
      <div className="help-hero-dots absolute inset-0" aria-hidden="true" />

      <div
        className="help-orb-float pointer-events-none absolute top-[-9rem] right-[-7rem] size-[26rem] rounded-full bg-white/10"
        aria-hidden="true"
      />
      <div
        className="help-orb-float-reverse pointer-events-none absolute bottom-[-14rem] left-[-9rem] size-[30rem] rounded-full bg-white/5"
        aria-hidden="true"
      />

      <div className="container-x relative pt-14 pb-9 text-center sm:pt-20 lg:pt-24">
        <h1
          id="help-hero-title"
          className="mx-auto max-w-3xl text-[26px] leading-tight font-bold text-white sm:text-[34px] lg:text-[40px]"
        >
          Ada yang Bisa Kami Bantu?
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-[12.5px] leading-relaxed text-white/85 sm:text-[13.5px]">
          Temukan jawaban, panduan, dan bantuan terkait penggunaan Dondu.
        </p>
      </div>

      <div className="container-x relative pb-14 sm:pb-16">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {HELP_CATEGORIES.map((category, index) => {
            const isExternal = category.href.startsWith("http");
            const isAnchor = category.href.startsWith("#");

            const className =
              "group help-card-glow flex h-full items-start gap-3 rounded-2xl bg-white p-5 text-left shadow-card transition-[transform,box-shadow,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 hover:shadow-lift active:translate-y-0";

            const content = (
              <>
                <div className="flex-1">
                  <h2 className="text-[14px] leading-snug font-semibold text-brand-600 transition-colors duration-200 group-hover:text-brand-500 sm:text-[15px]">
                    {category.title}
                  </h2>
                  <p className="mt-2 text-[11.5px] leading-relaxed text-ink/75">
                    {category.description}
                  </p>
                </div>
                <span className="grid size-14 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-500 transition-[transform,background-color,color,box-shadow] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-110 group-hover:-rotate-6 group-hover:bg-brand-500 group-hover:text-white group-hover:shadow-sm lg:size-16">
                  <Icon name={category.icon} size={26} />
                </span>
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
                    className={className}
                  >
                    {content}
                  </a>
                ) : isAnchor ? (
                  <a href={category.href} className={className}>
                    {content}
                  </a>
                ) : (
                  <Link to={category.href} className={className}>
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
