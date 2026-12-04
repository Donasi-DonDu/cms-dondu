import { HERO_CARD_MOCKUP } from "@/features/how-to-fundraise/data/howToFundraise";
import { Icon } from "@/features/landing/components/shared/Icon";

function HeroCampaignCardMockup() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative hidden select-none lg:block lg:w-[440px] xl:w-[500px]"
    >
      <div className="fundraise-float-slow lg:-my-14 xl:-my-16">
        <div className="-rotate-[10deg] rounded-[28px] border border-line/60 bg-white p-5 shadow-[0_28px_60px_-14px_rgba(0,0,0,0.4)]">
          <div className="relative aspect-[16/9] overflow-hidden rounded-[18px] bg-soft">
            <img
              src={HERO_CARD_MOCKUP.image}
              alt=""
              className="size-full object-cover"
            />

            <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[11px] font-medium text-ink shadow-xs">
              <Icon name="clock" size={13} className="text-ink/80" />
              {HERO_CARD_MOCKUP.daysLeft}
            </span>
          </div>

          <p className="mt-4 text-[18px] leading-[1.28] font-bold text-ink xl:text-[20px]">
            {HERO_CARD_MOCKUP.title}
          </p>

          <p className="mt-2 line-clamp-3 text-[11.5px] leading-[1.6] text-ink/75">
            {HERO_CARD_MOCKUP.excerpt}
          </p>

          <p className="mt-3.5 inline-flex items-center gap-1.5 text-[11.5px] text-muted">
            <span className="grid size-4 place-items-center rounded-full bg-brand-500 text-white">
              <Icon name="check" size={10} />
            </span>
            {HERO_CARD_MOCKUP.organizer}
          </p>

          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-line">
            <div
              className="relative h-full overflow-hidden rounded-full bg-brand-500"
              style={{ width: `${HERO_CARD_MOCKUP.progressPercent}%` }}
            >
              <span
                aria-hidden="true"
                className="fundraise-progress-shimmer absolute inset-y-0 left-0 w-1/2 bg-linear-to-r from-transparent via-white/45 to-transparent"
              />
            </div>
          </div>

          <div className="mt-2.5 flex items-baseline justify-between text-[12px]">
            <span className="font-bold text-ink">{HERO_CARD_MOCKUP.raised}</span>
            <span className="text-muted">{HERO_CARD_MOCKUP.target}</span>
          </div>

          <div className="mt-0.5 flex items-baseline justify-between text-[11px]">
            <span className="font-medium text-brand-500">
              {HERO_CARD_MOCKUP.progressLabel}
            </span>
            <span className="font-medium text-brand-500">
              {HERO_CARD_MOCKUP.donorsLabel}
            </span>
          </div>

          <div className="mt-4 flex items-center justify-between gap-3 pt-1">
            <span className="inline-flex items-center gap-2 rounded-full bg-brand-500 px-5 py-2.5 text-[12px] font-semibold text-white">
              <Icon name="heart-hand" size={15} />
              Donasi Sekarang
            </span>

            <span className="inline-flex items-center gap-1 text-[12px] font-medium text-brand-500">
              Baca Selengkapnya
              <Icon name="chevron-right" size={14} />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function HowToFundraiseHero() {
  return (
    <section
      className="fundraise-hero-surface relative overflow-hidden"
      aria-labelledby="cara-galang-title"
    >
      <div
        aria-hidden="true"
        className="fundraise-float-slow pointer-events-none absolute -top-28 -left-24 size-[26rem] rounded-full bg-white/8"
      />
      <div
        aria-hidden="true"
        className="fundraise-float-reverse pointer-events-none absolute top-14 left-[22%] size-[10rem] rounded-full bg-white/8"
      />
      <div
        aria-hidden="true"
        className="fundraise-float-reverse pointer-events-none absolute -bottom-36 left-[34%] size-[22rem] rounded-full bg-white/6"
      />
      <div
        aria-hidden="true"
        className="fundraise-float-slow pointer-events-none absolute -right-24 -bottom-24 size-[24rem] rounded-full bg-white/8"
      />

      <div className="container-x relative flex min-h-[24rem] items-center justify-between gap-10 py-14 sm:min-h-[27rem] sm:py-16 lg:min-h-[29rem] lg:py-20">
        <div className="max-w-[34rem] text-left">
          <h1
            id="cara-galang-title"
            className="text-[28px] leading-[1.16] font-semibold text-white sm:text-[36px] lg:text-[42px]"
          >
            Mulai Penggalangan Dana dengan Dondu
          </h1>

          <p className="mt-4 text-[13px] leading-[1.7] text-white/90 sm:text-[14.5px]">
            Punya kebutuhan yang ingin dibantu? Sampaikan kebutuhanmu melalui Dondu.
            Kami membantu menghubungkan kebutuhan yang jelas dengan orang-orang yang
            ingin berbagi.
          </p>
        </div>

        <HeroCampaignCardMockup />
      </div>
    </section>
  );
}
