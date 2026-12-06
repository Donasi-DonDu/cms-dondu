import { HERO_CARD_MOCKUP } from "@/features/how-to-fundraise/data/howToFundraise";
import { Icon } from "@/shared/components/ui/Icon";

function HeroCampaignCardMockup() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative hidden select-none lg:block lg:w-[420px] xl:w-[460px]"
    >
      <div className="fundraise-float-slow -translate-y-8 lg:-my-20 lg:-translate-y-12 xl:-my-24">
        <div className="-rotate-[10deg] rounded-[28px] border border-line/60 bg-white p-4 shadow-[0_28px_60px_-14px_rgba(0,0,0,0.4)] xl:p-5">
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

          <p className="mt-3.5 text-[17px] leading-[1.28] font-bold text-ink xl:text-[19px]">
            {HERO_CARD_MOCKUP.title}
          </p>

          <p className="mt-1.5 line-clamp-2 text-[11.5px] leading-[1.55] text-ink/75">
            {HERO_CARD_MOCKUP.excerpt}
          </p>

          <p className="mt-3 inline-flex items-center gap-1.5 text-[11.5px] text-muted">
            <span className="grid size-4 place-items-center rounded-full bg-brand-500 text-white">
              <Icon name="check" size={10} />
            </span>
            {HERO_CARD_MOCKUP.organizer}
          </p>

          <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-line">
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

          <div className="mt-2 flex items-baseline justify-between text-[12px]">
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

          <div className="mt-3.5 flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-brand-500 px-5 py-2 text-[12px] font-semibold text-white">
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
      {/* Titik-titik halus di atas gradasi, mengikuti halaman Bantuan */}
      <div
        aria-hidden="true"
        className="fundraise-hero-dots pointer-events-none absolute inset-0"
      />

      {/* Buletan kiri — mundur makin ke tepi */}
      <div
        aria-hidden="true"
        className="fundraise-float-slow pointer-events-none absolute -top-28 -left-40 size-[26rem] rounded-full bg-white/8"
      />
      {/* Buletan tengah — dikecilin & ditempel ke kartu mockup */}
      <div
        aria-hidden="true"
        className="fundraise-float-reverse pointer-events-none absolute -bottom-36 left-[50%] size-[16rem] rounded-full bg-white/6"
      />
      {/* Buletan kanan — digeser ke bawah */}
      <div
        aria-hidden="true"
        className="fundraise-float-slow pointer-events-none absolute -right-24 -bottom-36 size-[24rem] rounded-full bg-white/8"
      />

      <div className="container-x relative flex min-h-[17rem] items-center justify-between gap-8 py-6 sm:min-h-[18.5rem] sm:py-7 lg:min-h-[20rem] lg:py-8">
        <div className="max-w-[34rem] text-left">
          <h1
            id="cara-galang-title"
            className="text-[28px] leading-[1.16] font-semibold text-white sm:text-[36px] lg:text-[42px]"
          >
            Mulai Penggalangan Dana dengan Dondu
          </h1>

          <p className="mt-3 text-[13px] leading-[1.65] text-white/90 sm:text-[14.5px]">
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