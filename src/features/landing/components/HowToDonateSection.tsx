import { GOODS_STEPS, MONEY_STEPS } from '@/features/landing/data/donation'
import type { DonationStep } from '@/features/landing/types'
import { Blob } from '@/features/landing/components/shared/Blob'
import { Icon } from '@/features/landing/components/shared/Icon'
import { SectionHeading } from '@/features/landing/components/shared/SectionHeading'

interface StepCardProps {
  step: DonationStep
}

function StepCard({ step }: StepCardProps) {
  const isActive = step.active === true

  return (
    <div
      className={[
        'flex h-full w-[17.5rem] shrink-0 snap-start flex-col rounded-2xl px-5 py-5 text-center sm:w-[19rem]',
        isActive
          ? 'bg-brand-500 text-white shadow-[0_18px_40px_-24px_rgba(6,134,93,0.9)]'
          : 'border border-line bg-white text-ink shadow-[0_10px_30px_-24px_rgba(6,58,43,0.5)]',
      ].join(' ')}
    >
      <div className="flex items-center justify-center gap-2.5">
        <span
          className={[
            'grid size-9 shrink-0 place-items-center rounded-full border',
            isActive ? 'border-white/70 text-white' : 'border-brand-500/70 text-brand-500',
          ].join(' ')}
        >
          <Icon name={step.icon} size={17} />
        </span>
        <h4 className="text-[12.5px] leading-tight font-semibold">{step.title}</h4>
      </div>

      <p
        className={[
          'mt-3 text-[10.5px] leading-relaxed',
          isActive ? 'text-white/85' : 'text-muted',
        ].join(' ')}
      >
        {step.description}
      </p>
    </div>
  )
}

interface StepArrowProps {
  direction: 'right' | 'left'
}

function StepArrow({ direction }: StepArrowProps) {
  return (
    <span
      className="mx-2 flex w-9 shrink-0 items-center text-brand-500 sm:mx-3 sm:w-11"
      aria-hidden="true"
    >
      <span className="h-px flex-1 border-t-2 border-dashed border-current" />
      <Icon name={direction === 'right' ? 'chevron-right' : 'chevron-left'} size={14} className="-ml-1" />
    </span>
  )
}

interface StepperRowProps {
  steps: DonationStep[]
  direction: 'right' | 'left'
}

function StepperRow({ steps, direction }: StepperRowProps) {
  return (
    <div
      className="no-scrollbar -mx-5 mt-5 flex snap-x snap-mandatory items-stretch overflow-x-auto px-5 pb-2 sm:-mx-8 sm:px-8 lg:mx-0 lg:px-0"
      role="list"
      aria-label={direction === 'right' ? 'Langkah donasi uang' : 'Langkah donasi barang'}
    >
      {steps.map((step, index) => (
        <div key={step.id} role="listitem" className="flex items-stretch">
          <StepCard step={step} />
          {index < steps.length - 1 ? <StepArrow direction={direction} /> : null}
        </div>
      ))}
    </div>
  )
}

export function HowToDonateSection() {
  const goodsSteps = [...GOODS_STEPS].reverse()

  return (
    <section id="cara-berdonasi" className="relative scroll-mt-24 overflow-hidden pt-12 pb-16 sm:pb-20">
      <Blob className="bottom-[-9rem] left-[-8rem] size-[26rem] opacity-70" tone="mint" />
      <Blob className="top-[6rem] right-[-10rem] size-[22rem] opacity-50" tone="soft" />

      <div className="container-x relative">
        <SectionHeading
          title="Pilih Cara Kamu Membantu"
          description="Setiap kebutuhan memiliki bentuk bantuan yang berbeda. Pilih untuk memberikan donasi uang atau barang sesuai dengan kebutuhan campaign yang ingin kamu dukung."
          align="right"
          italicDescription
        />

        <div className="mt-10">
          <div>
            <h3 className="text-[15px] font-semibold text-brand-700 sm:text-[16px]">Donasi Uang</h3>
            <p className="mt-1 text-[11.5px] text-muted italic">
              Berikan bantuan dalam bentuk dana untuk mendukung kebutuhan campaign.
            </p>
          </div>

          <StepperRow steps={MONEY_STEPS} direction="right" />
        </div>

        <div className="mt-12">
          <div className="text-left lg:text-right">
            <h3 className="text-[15px] font-semibold text-brand-700 sm:text-[16px]">Donasi Barang</h3>
            <p className="mt-1 text-[11.5px] text-muted italic">
              Berikan barang sesuai dengan daftar kebutuhan yang sedang diperlukan.
            </p>
          </div>

          <StepperRow steps={goodsSteps} direction="left" />
        </div>
      </div>
    </section>
  )
}
