import { Icon } from "@/features/landing/components/shared/Icon";

function Frame148Card() {
  return (
    <div className="flex w-[212px] shrink-0 flex-col rounded-2xl border border-line bg-white p-2.5 shadow-[0_4px_14px_-6px_rgba(6,58,43,0.18)]">
      <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-soft">
        <img
          src="/landing/karhutla.jpg"
          alt=""
          className="size-full object-cover"
        />

        <div className="absolute top-2 left-2 flex gap-1">
          <span className="rounded-full bg-white/95 px-2 py-0.5 text-[6.5px] font-medium text-ink shadow-xs">
            Bencana Alam
          </span>
          <span className="rounded-full bg-white/95 px-2 py-0.5 text-[6.5px] font-medium text-ink shadow-xs">
            Kebakaran Hutan
          </span>
        </div>

        <span className="absolute top-2 right-2 grid size-5 place-items-center rounded-full bg-white/95 text-brand-500 shadow-xs">
          <Icon name="bookmark" size={10} />
        </span>

        <span className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[6.5px] font-medium text-ink shadow-xs">
          <Icon name="clock" size={8} />
          7 Hari Lagi
        </span>
      </div>

      <p className="mt-2.5 line-clamp-2 text-[10.5px] leading-[1.3] font-bold text-ink">
        Di Saat Karhutla Membutuhkan, Bantuan Kita Menjadi Harapan
      </p>

      <p className="mt-1 line-clamp-2 text-[7px] leading-[1.45] text-muted">
        Karhutla sedang berada dalam kondisi yang membutuhkan perhatian dan bantuan dari
        berbagai pihak di sejumlah posko.
      </p>

      <p className="mt-2 inline-flex items-center gap-1 text-[7px] text-muted">
        <Icon name="check-circle" size={9} className="text-brand-500" />
        Palang Merah Indonesia
      </p>

      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-brand-100">
        <div className="relative h-full w-[62%] overflow-hidden rounded-full bg-brand-500">
          <span
            aria-hidden="true"
            className="how-progress-shimmer absolute inset-y-0 left-0 w-1/2 bg-linear-to-r from-transparent via-white/45 to-transparent"
          />
        </div>
      </div>

      <div className="mt-1.5 flex items-baseline justify-between text-[7.5px]">
        <span className="font-bold text-ink">Rp 185 jt</span>
        <span className="text-muted">dari Rp 320 jt</span>
      </div>

      <div className="mt-0.5 flex items-baseline justify-between text-[6.5px]">
        <span className="font-semibold text-brand-500">58% tercapai</span>
        <span className="text-muted">1.240 donatur</span>
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-2 pt-0.5">
        <span className="inline-flex items-center gap-1 rounded-full bg-brand-500 px-2.5 py-1 text-[7px] font-semibold text-white">
          <Icon name="heart-hand" size={9} />
          Donasi Sekarang
        </span>

        <span className="inline-flex items-center gap-0.5 text-[7px] font-medium text-brand-600">
          Baca Selengkapnya
          <Icon name="chevron-right" size={8} />
        </span>
      </div>
    </div>
  );
}

interface Frame148MockupProps {
  className?: string;
}

/**
 * Mockup layar pencarian & kartu campaign sesuai Figma Frame 148.
 */
export function Frame148Mockup({ className = "" }: Frame148MockupProps) {
  return (
    <div
      className={[
        "overflow-hidden rounded-[38px] border border-line/70 bg-white px-7 py-7 shadow-[0_24px_54px_-16px_rgba(6,58,43,0.22)] xl:rounded-[44px]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="flex items-center justify-between rounded-full border-[1.5px] border-brand-500/80 bg-white py-1.5 pr-1.5 pl-4 shadow-xs">
        <div className="flex items-center gap-2.5">
          <Icon name="search" size={14} className="text-muted" />
          <span className="text-[12px] font-semibold text-ink">
            Karhutla
            <span className="how-cursor-blink ml-0.5 inline-block h-3.5 w-[1.5px] translate-y-0.5 bg-ink/80" />
          </span>
        </div>

        <span className="grid h-7 w-9 place-items-center rounded-full bg-brand-500 text-white">
          <Icon name="arrow-right" size={13} />
        </span>
      </div>

      <div className="mt-5 flex gap-3.5 overflow-hidden">
        <Frame148Card />
        <Frame148Card />
        <Frame148Card />
      </div>
    </div>
  );
}
