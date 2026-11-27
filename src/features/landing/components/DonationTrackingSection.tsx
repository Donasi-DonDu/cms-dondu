import { TRACKING_FEATURES, TRACKING_INTRO } from '@/features/landing/data/donation'
import { Blob } from '@/features/landing/components/shared/Blob'
import { Icon } from '@/features/landing/components/shared/Icon'
import { ScrollReveal } from '@/components/ui/ScrollReveal'

export function DonationTrackingSection() {
  return (
    <section className="relative py-16 sm:py-20">
      <Blob tone="strong" edge="right" className="top-[-6rem] right-[-12rem] size-[44rem]" />
      <Blob tone="soft" edge="left" className="bottom-[-12rem] left-[-14rem] size-[30rem]" />

      <div className="container-x relative">
        <ScrollReveal direction="up" className="mx-auto max-w-2xl text-center">
          <h2 className="text-[24px] leading-tight font-semibold text-brand-500 sm:text-[28px] lg:text-[32px]">
            Donasi Yang Kamu Berikan, Bisa Kamu Pantau
          </h2>
          <p className="mt-3 text-[12.5px] leading-relaxed text-ink/70 sm:text-[13px]">
            {TRACKING_INTRO}
          </p>
        </ScrollReveal>

        <div className="no-scrollbar mt-9 flex snap-x gap-4 overflow-x-auto pb-2 sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-3 xl:grid-cols-5">
          {TRACKING_FEATURES.map((feature, index) => (
            <ScrollReveal
              key={feature.id}
              direction="up"
              delayMs={index * 70}
              className="flex min-w-[15rem] snap-start sm:min-w-0"
            >
              <article className="group flex w-full flex-col rounded-xl bg-soft p-5 shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lift">
                <span className="grid size-10 place-items-center rounded-full bg-[#e8e8e8] text-brand-600 transition-transform duration-300 ease-out group-hover:scale-110 group-hover:rotate-6">
                  <Icon name={feature.icon} size={19} />
                </span>
                <h3 className="mt-3.5 text-[12.5px] leading-snug font-semibold text-ink">
                  {feature.title}
                </h3>
                <p className="mt-1.5 text-[10.5px] leading-relaxed text-muted">{feature.description}</p>
              </article>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  )
}
