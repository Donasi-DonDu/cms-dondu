import { TRACKING_FEATURES, TRACKING_INTRO } from '@/features/landing/data/donation'
import { Blob } from '@/features/landing/components/shared/Blob'
import { Icon } from '@/features/landing/components/shared/Icon'

export function DonationTrackingSection() {
  return (
    <section className="soft-bg relative overflow-hidden border-y border-line/70 py-16 sm:py-20">
      <Blob className="top-[-6rem] right-[-8rem] size-[24rem] opacity-60" tone="mint" />
      <Blob className="bottom-[-10rem] left-[-10rem] size-[28rem] opacity-50" tone="soft" />

      <div className="container-x relative">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-[24px] leading-tight font-semibold text-brand-500 sm:text-[28px] lg:text-[32px]">
            Donasi Yang Kamu Berikan, Bisa Kamu Pantau
          </h2>
          <p className="mt-3 text-[12.5px] leading-relaxed text-ink/70 sm:text-[13px]">
            {TRACKING_INTRO}
          </p>
        </div>

        <div className="no-scrollbar mt-9 flex snap-x gap-4 overflow-x-auto pb-2 sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-3 xl:grid-cols-5">
          {TRACKING_FEATURES.map((feature) => (
            <article
              key={feature.id}
              className="flex min-w-[15rem] snap-start flex-col rounded-xl border border-line bg-white p-5 shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lift sm:min-w-0"
            >
              <span className="grid size-10 place-items-center rounded-full bg-brand-50 text-brand-600">
                <Icon name={feature.icon} size={19} />
              </span>
              <h3 className="mt-3.5 text-[12.5px] leading-snug font-semibold text-ink">
                {feature.title}
              </h3>
              <p className="mt-1.5 text-[10.5px] leading-relaxed text-muted">{feature.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
