import { JOURNEY_STEPS } from '@/features/landing/data/donation'
import type { JourneyStep } from '@/features/landing/types'
import { Blob } from '@/features/landing/components/shared/Blob'
import { Icon } from '@/features/landing/components/shared/Icon'
import { SectionHeading } from '@/features/landing/components/shared/SectionHeading'

interface JourneyCardProps {
  step: JourneyStep
  className?: string
}

function JourneyCard({ step, className = '' }: JourneyCardProps) {
  return (
    <article
      className={[
        'relative isolate flex min-h-[13.5rem] flex-col justify-start overflow-hidden rounded-2xl bg-brand-500 p-7 text-white shadow-card sm:p-8',
        className,
      ].join(' ')}
    >
      <img
        src={step.image}
        alt=""
        loading="lazy"
        className="absolute inset-0 -z-20 size-full object-cover"
      />
      <div
        className="absolute inset-0 -z-10 bg-linear-to-r from-[#06865d] from-10% via-[#0b8b64]/95 via-45% to-[#e7f1ed]/85"
        aria-hidden="true"
      />

      <span className="grid size-11 shrink-0 place-items-center rounded-full border border-white/60 bg-white/5">
        <Icon name={step.icon} size={20} />
      </span>

      <h3 className="mt-4 text-[20px] leading-tight font-semibold sm:text-[23px]">{step.title}</h3>
      <p className="mt-2 max-w-[14rem] text-[12px] leading-relaxed text-white/90 sm:text-[12.5px]">
        {step.description}
      </p>
    </article>
  )
}

export function DonationInfoSection() {
  const [first, second, third] = JOURNEY_STEPS

  return (
    <section id="transparansi" className="relative scroll-mt-24 overflow-hidden py-14 sm:py-16">
      <Blob className="top-[-8rem] left-[-10rem] size-[26rem] opacity-70" tone="mint" />
      <Blob className="right-[-12rem] bottom-[-6rem] size-[30rem] opacity-60" tone="soft" />
      <Blob className="top-1/3 left-1/2 size-[18rem] -translate-x-1/2 opacity-50" tone="brand" />

      <div className="container-x relative">
        <SectionHeading
          title="Lebih Dekat dengan Perjalanan Donasimu"
          description="Setiap donasi melalui Dondu melewati proses yang jelas, mulai dari bantuan diberikan hingga diterima dan dilaporkan secara transparan."
          align="center"
          italicDescription
        />

        <div className="mt-10 grid gap-5 lg:grid-cols-2 lg:gap-6">
          <JourneyCard step={first} />
          <JourneyCard step={second} />
        </div>

        <div className="mt-5 flex justify-center lg:mt-6">
          <JourneyCard step={third} className="w-full lg:w-[62%]" />
        </div>
      </div>
    </section>
  )
}
