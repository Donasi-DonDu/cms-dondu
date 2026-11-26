import type { AuthMode } from '@/features/landing/types'
import { Button } from '@/features/landing/components/shared/Button'
import { Icon } from '@/features/landing/components/shared/Icon'

interface CTASectionProps {
  onOpenAuth: (mode: AuthMode) => void
}

export function CTASection({ onOpenAuth }: CTASectionProps) {
  return (
    <section className="bg-[linear-gradient(to_bottom,transparent_60%,#dcece6)] pb-16 sm:pb-20">
      <div className="container-x">
        <div className="relative flex flex-col gap-8 overflow-hidden rounded-3xl bg-linear-to-r from-[#058d62] to-[#01ca8a] px-7 py-10 sm:px-10 sm:py-12 lg:flex-row lg:items-center lg:justify-between lg:px-14 lg:py-14">
          <div className="max-w-xl">
            <h2 className="text-[24px] leading-tight font-semibold text-white italic sm:text-[28px] lg:text-[32px]">
              Jangan hadapi semuanya sendirian.
            </h2>
            <p className="mt-3 text-[11.5px] leading-relaxed text-white/90 sm:text-[12.5px]">
              Ceritakan kebutuhanmu melalui Dondu dan buka kesempatan bagi lebih banyak orang untuk
              memberikan dukungan. Setelah diajukan, penggalangan akan diperiksa terlebih dahulu
              sebelum dapat dipublikasikan.
            </p>
          </div>

          <Button
            variant="white"
            size="lg"
            onClick={() => onOpenAuth('register')}
            className="w-fit shrink-0 px-6 py-3.5 text-brand-600"
          >
            <img 
              src="/images/dondu-icon.svg"
              alt=""
              className="size-4 object-contain"
              />
            Mulai Galang Dana
          </Button>
        </div>
      </div>
    </section>
  )
}
