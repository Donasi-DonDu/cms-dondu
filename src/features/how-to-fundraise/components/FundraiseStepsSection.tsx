
import { ScrollReveal } from "@/shared/components/ui/ScrollReveal";
import { FUNDRAISE_STEPS } from "@/features/how-to-fundraise/data/howToFundraise";
import { Blob } from "@/shared/components/ui/Blob";

export function FundraiseStepsSection() {
  return (
    <section
      className="relative overflow-hidden py-16 sm:py-20 lg:py-24"
      aria-labelledby="bagaimana-galang-title"
    >
      <Blob tone="soft" edge="left" className="top-24 -left-48 size-[30rem]" />
      <Blob tone="mint" edge="right" className="-right-52 bottom-10 size-[32rem]" />

      <div className="container-x relative">
        <ScrollReveal direction="up" className="mx-auto max-w-2xl text-center">
          <h2
            id="bagaimana-galang-title"
            className="text-[24px] leading-tight font-semibold text-brand-500 sm:text-[28px] lg:text-[32px]"
          >
            Bagaimana Cara Menggalang Dana?
          </h2>

          <p className="mt-3 text-[12.5px] leading-relaxed text-ink/80 italic sm:text-[13.5px]">
            Proses penggalangan dana di Dondu dilakukan secara bertahap agar kejelasan,
            identitas penggalang dana, dan informasi campaign dapat dipastikan sebelum
            dipublikasikan.
          </p>
        </ScrollReveal>

        <ol className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
          {FUNDRAISE_STEPS.map((step, index) => (
            <li key={step.id} className="flex">
              <ScrollReveal
                direction="up"
                delayMs={(index % 3) * 80}
                className="flex w-full"
              >
                <article className="group fundraise-step-card flex w-full flex-col px-7 py-7">
                  <span className="grid size-10 place-items-center rounded-full border border-brand-500/40 bg-brand-50 transition-transform duration-300 group-hover:scale-110">
                    <img
                      src="/images/dondu-icon.svg"
                      alt=""
                      className="size-5 object-contain"
                    />
                  </span>

                  <h3 className="mt-4 text-[15px] leading-snug font-semibold text-brand-600 sm:text-[16px]">
                    {step.title}
                  </h3>

                  <p className="mt-2.5 text-[12px] leading-[1.65] text-ink/75 sm:text-[12.5px]">
                    {step.description}
                  </p>
                </article>
              </ScrollReveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
