import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Campaign } from '@/shared/types'
import { Icon } from '@/shared/components/ui/Icon'

interface CampaignCarouselProps {
  items: Campaign[]
}

const AUTOPLAY_MS = 4200
const GAP = 20

/**
 * Galeri kampanye dengan peek effect (kartu tetangga terlihat sebagian),
 * autoplay mulus, dan loop tanpa jeda memakai duplikasi slide.
 */
export function CampaignCarousel({ items }: CampaignCarouselProps) {
  const viewportRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  const [animate, setAnimate] = useState(true)
  const [metrics, setMetrics] = useState({ offset: 0, step: 0 })
  const [isPaused, setIsPaused] = useState(false)
  const [reduceMotion, setReduceMotion] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  const slides = [...items, ...items]
  const total = items.length

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')

    const onChange = (event: MediaQueryListEvent) => setReduceMotion(event.matches)
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  useLayoutEffect(() => {
    const measure = () => {
      const viewport = viewportRef.current
      const first = trackRef.current?.querySelector<HTMLElement>('[data-slide]')
      if (!viewport || !first) return

      const cardWidth = first.offsetWidth
      setMetrics({
        offset: Math.max(0, (viewport.clientWidth - cardWidth) / 2),
        step: cardWidth + GAP,
      })
    }

    measure()

    const observer = new ResizeObserver(measure)
    if (viewportRef.current) observer.observe(viewportRef.current)

    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (isPaused || reduceMotion || total < 2) return

    const timer = window.setInterval(() => {
      setAnimate(true)
      setIndex((current) => current + 1)
    }, AUTOPLAY_MS)

    return () => window.clearInterval(timer)
  }, [isPaused, reduceMotion, total])

  // Setelah slide klon pertama tampil, lompat tanpa animasi ke slide aslinya.
  useEffect(() => {
    if (index < total) return

    const timer = window.setTimeout(() => {
      setAnimate(false)
      setIndex(0)
    }, 640)

    return () => window.clearTimeout(timer)
  }, [index, total])

  // Nyalakan kembali transisi setelah lompatan.
  useEffect(() => {
    if (animate || index !== 0) return
    const frame = requestAnimationFrame(() => setAnimate(true))
    return () => cancelAnimationFrame(frame)
  }, [animate, index])

  const goTo = useCallback((target: number) => {
    setAnimate(true)
    setIndex(((target % total) + total) % total)
  }, [total])

  // Mundur dari slide pertama: lompat (tanpa animasi) ke klon pertama lalu geser
  // satu langkah ke slide terakhir, supaya tidak menyapu seluruh track.
  const goPrev = useCallback(() => {
    if (index > 0) {
      setAnimate(true)
      setIndex(index - 1)
      return
    }

    setAnimate(false)
    setIndex(total)
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        setAnimate(true)
        setIndex(total - 1)
      }),
    )
  }, [index, total])

  return (
    <div
      className="relative"
      role="group"
      aria-roledescription="carousel"
      aria-label="Kampanye mendesak"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
    >
      <div ref={viewportRef} className="overflow-hidden py-2">
        <div
          ref={trackRef}
          className="flex will-change-transform"
          style={{
            gap: GAP,
            transform: `translateX(${metrics.offset - index * metrics.step}px)`,
            transition: animate ? 'transform 620ms cubic-bezier(0.22, 0.61, 0.36, 1)' : 'none',
          }}
        >
          {slides.map((campaign, slideIndex) => {
            const isActive = slideIndex === index

            return (
              <Link
                key={`${campaign.id}-${slideIndex}`}
                data-slide
                to={`/katalog/${campaign.id}`}
                aria-hidden={!isActive}
                tabIndex={isActive ? 0 : -1}
                className={[
                  'group relative flex w-[86%] shrink-0 flex-col justify-between overflow-hidden rounded-2xl bg-brand-900 p-5 text-white transition-all duration-500 sm:w-[64%] lg:w-[56%]',
                  'min-h-[14rem] sm:min-h-[16rem]',
                  isActive ? 'scale-100 opacity-100' : 'scale-[0.96] opacity-70',
                ].join(' ')}
              >
                {campaign.image ? (
                  <img
                    src={campaign.image}
                    alt={campaign.imageAlt}
                    loading="lazy"
                    className="absolute inset-0 size-full object-cover transition duration-700 group-hover:scale-[1.03]"
                  />
                ) : null}
                <div
                  className="absolute inset-0 bg-linear-to-t from-brand-900/90 via-brand-900/45 to-brand-900/10"
                  aria-hidden="true"
                />

                <div className="relative flex flex-wrap gap-2">
                  {campaign.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-white/45 px-3 py-1 text-[10px] text-white/95"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="relative">
                  <h3 className="line-clamp-2 text-[15px] leading-snug font-semibold sm:text-[17px]">
                    {campaign.title}
                  </h3>
                  <span className="mt-2 inline-flex items-center gap-1.5 text-[11px] text-white/85">
                    Baca Selengkapnya
                    <Icon name="arrow-right" size={13} />
                  </span>
                </div>
              </Link>
            )
          })}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-center gap-3">
        <button
          type="button"
          aria-label="Kampanye sebelumnya"
          onClick={goPrev}
          className="grid size-8 place-items-center rounded-full border border-line bg-white text-ink/70 transition hover:border-brand-300 hover:text-brand-600"
        >
          <Icon name="chevron-left" size={15} />
        </button>

        <div className="flex items-center gap-1.5">
          {items.map((campaign, dotIndex) => {
            const isActive = index % total === dotIndex

            return (
              <button
                key={campaign.id}
                type="button"
                aria-label={`Slide ${dotIndex + 1}`}
                aria-current={isActive}
                onClick={() => goTo(dotIndex)}
                className={[
                  'h-1.5 rounded-full transition-all duration-300',
                  isActive ? 'w-6 bg-brand-500' : 'w-1.5 bg-line hover:bg-brand-200',
                ].join(' ')}
              />
            )
          })}
        </div>

        <button
          type="button"
          aria-label="Kampanye berikutnya"
          onClick={() => {
            setAnimate(true)
            setIndex((current) => (current >= total ? 0 : current + 1))
          }}
          className="grid size-8 place-items-center rounded-full border border-line bg-white text-ink/70 transition hover:border-brand-300 hover:text-brand-600"
        >
          <Icon name="chevron-right" size={15} />
        </button>
      </div>
    </div>
  )
}
