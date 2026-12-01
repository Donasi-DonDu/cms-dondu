import { ScrollReveal } from "@/shared/components/ui/ScrollReveal";
import {
  PREPARATION_CHECKLISTS,
  PREPARATION_NOTICE,
} from "@/features/how-to-fundraise/data/howToFundraise";

export function PreparationSection() {
  return (
    <section
      className="relative overflow-hidden bg-shell py-16 sm:py-20 lg:py-24"
      aria-labelledby="perlu-disiapkan-title"
    >
      <div className="container-x relative">
        <ScrollReveal direction="up" className="max-w-xl">
          <h2
            id="perlu-disiapkan-title"
            className="text-[24px] leading-tight font-semibold text-brand-500 sm:text-[28px] lg:text-[32px]"
          >
            Apa yang Perlu Disiapkan?
          </h2>
          <p className="mt-2.5 text-[12.5px] leading-relaxed text-ink/80 sm:text-[13.5px]">
            Siapkan informasi yang jelas sebelum mengajukan penggalangan dana.
          </p>
        </ScrollReveal>

        <div className="mt-10 grid gap-6 lg:grid-cols-2 lg:gap-7">
          {PREPARATION_CHECKLISTS.map((group, index) => (
            <ScrollReveal
              key={group.id}
              direction={index === 0 ? "left" : "right"}
              delayMs={index * 90}
              className="flex"
            >
              <article className="fundraise-prep-card flex w-full flex-col rounded-[20px] border border-line/80 bg-white px-7 py-8 sm:px-9 sm:py-9">
                <h3 className="text-center text-[16px] leading-snug font-semibold text-brand-500 sm:text-[18px]">
                  {group.title}
                </h3>

                <p className="mt-5 text-[12.5px] leading-relaxed text-ink/85 sm:text-[13px]">
                  {group.intro}
                </p>

                <ul className="mt-3.5 space-y-2 text-[12.5px] leading-relaxed text-ink/80 sm:text-[13px]">
                  {group.items.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-2 size-1.5 shrink-0 rounded-full bg-brand-500"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </ScrollReveal>
          ))}
        </div>

        <ScrollReveal direction="up" delayMs={140}>
          <div className="mt-8 rounded-xl border-x-2 border-y border-x-rose-400/80 border-y-line/80 bg-white/95 px-6 py-4 text-center shadow-xs">
            <p className="text-[11.5px] leading-relaxed text-ink/80 sm:text-[12px]">
              <strong className="font-semibold text-ink">Perlu Diperhatikan:</strong>{" "}
              {PREPARATION_NOTICE}
            </p>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
